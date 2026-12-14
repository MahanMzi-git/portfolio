"""Dependency-free structural and publication checks. Run: python scripts/check.py."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import re
import tempfile
from build_site import PUBLIC_FILES, build

ROOT = Path(__file__).resolve().parents[1]
VOID = set('area base br col embed hr img input link meta param source track wbr'.split())


class Document(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack, self.nodes, self.errors = [], [], []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        self.nodes.append((tag, attrs, tuple(self.stack)))
        if tag not in VOID:
            self.stack.append(tag)

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID:
            self.handle_endtag(tag)

    def handle_endtag(self, tag):
        if not self.stack or self.stack[-1] != tag:
            self.errors.append(f'Unexpected closing {tag} at {self.getpos()}')
        else:
            self.stack.pop()


def check():
    source = (ROOT / 'index.html').read_text(encoding='utf-8')
    doc = Document()
    doc.feed(source)
    errors = doc.errors
    if doc.stack:
        errors.append(f'Unclosed elements: {doc.stack}')
    ids = [a['id'] for _, a, _ in doc.nodes if 'id' in a]
    if len(ids) != len(set(ids)):
        errors.append('Duplicate IDs')
    assert sum(t == 'main' for t, _, _ in doc.nodes) == 1, 'Exactly one main required'
    assert any(t == 'nav' and a.get('aria-label') for t, a, _ in doc.nodes), 'Named navigation required'
    assert 'href="#main-content"' in source, 'Skip link required'
    labels = {a.get('for') for t, a, _ in doc.nodes if t == 'label'}
    for tag, attrs, ancestors in doc.nodes:
        if tag == 'section' and 'main' not in ancestors:
            errors.append('Content section outside main')
        if tag in ('input', 'textarea') and attrs.get('id') not in labels:
            errors.append(f'Unlabelled field: {attrs.get("name")}')
        if tag == 'img' and not all(k in attrs for k in ('alt', 'width', 'height')):
            errors.append('Image missing alternative or intrinsic dimensions')
        if attrs.get('target') == '_blank' and 'noopener' not in attrs.get('rel', ''):
            errors.append('New-tab link missing noopener')
        for key in ('href', 'src'):
            value = attrs.get(key)
            if not value:
                continue
            url = urlsplit(value)
            if value == '#':
                errors.append('Placeholder link')
            elif value.startswith('#') and value[1:] not in ids:
                errors.append(f'Missing anchor: {value}')
            elif not url.scheme and url.path and not (ROOT / unquote(url.path)).is_file():
                errors.append(f'Missing asset: {value}')
    if re.search(r'GPA|CGPA|mailto:|tel:|\.pdf', source, re.I):
        errors.append('Unapproved GPA/contact/CV publication in page')
    if any(Path(asset).suffix.lower() == '.pdf' for asset in PUBLIC_FILES) or 'mahan-pic.png' in PUBLIC_FILES:
        errors.append('Private or unoptimized source asset in public build allowlist')
    for relative in PUBLIC_FILES:
        if not (ROOT / relative).is_file():
            errors.append(f'Allowlisted build file missing: {relative}')
    with tempfile.TemporaryDirectory(prefix='portfolio-public-check-') as temp:
        output = Path(temp) / 'site'
        build(output)
        emitted = {path.relative_to(output).as_posix() for path in output.rglob('*') if path.is_file()}
        if emitted != set(PUBLIC_FILES):
            errors.append(f'Unexpected public build files: {sorted(emitted ^ set(PUBLIC_FILES))}')
        if any(path.suffix.lower() == '.pdf' for path in output.rglob('*')):
            errors.append('Public build contains a PDF')
        try:
            build(output)
            errors.append('Public build did not refuse to overwrite existing output')
        except FileExistsError:
            pass
        try:
            build(ROOT / 'unsafe-build-check')
            errors.append('Public build allowed output inside repository')
        except ValueError:
            pass
    assert 'Full-Stack Developer' in source, 'Approved title required'
    css = (ROOT / 'pfstyle.css').read_text(encoding='utf-8')
    assert 'prefers-reduced-motion: reduce' in css, 'Reduced motion required'
    assert ':focus-visible' in css, 'Focus treatment required'
    # Contrast checks for shared text/action tokens; rendered surfaces still need review.
    tokens = dict(re.findall(r'--([\w-]+):\s*(#[0-9a-fA-F]{6})', (ROOT / 'assets/css/tokens.css').read_text()))
    def luminance(color):
        rgb = [int(color[i:i+2], 16) / 255 for i in (1, 3, 5)]
        rgb = [v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in rgb]
        return sum(v * w for v, w in zip(rgb, (.2126, .7152, .0722)))
    for fg, bg in [('text', 'bg'), ('muted', 'panel'), ('blue-bright', 'panel'), ('on-action', 'action')]:
        values = sorted([luminance(tokens[fg]), luminance(tokens[bg])])
        ratio = (values[1] + .05) / (values[0] + .05)
        print(f'{fg}/{bg}: {ratio:.2f}:1')
        if ratio < 4.5:
            errors.append(f'Contrast below 4.5:1: {fg}/{bg}')
    assert not errors, '\n'.join(errors)
    print('PASS: nesting, landmarks, anchors, local assets, labels, publication guards, motion and token contrast')


if __name__ == '__main__':
    check()
