"""Build an allowlisted static Pages artifact without legacy private documents."""
from pathlib import Path
import argparse
import os
import shutil
import tempfile

ROOT = Path(__file__).resolve().parents[1]
PUBLIC_FILES = (
    'index.html',
    'pfstyle.css',
    'assets/css/tokens.css',
    'assets/css/components.css',
    'assets/css/hero.css',
    'assets/css/projects-carousel.css',
    'assets/js/main.js',
    'assets/js/projects-carousel.js',
    'assets/images/favicon.svg',
    'assets/images/hero-portrait.webp',
)


def build(output: Path) -> Path:
    output = output.resolve()
    if output == ROOT or ROOT in output.parents:
        raise ValueError('Output must be outside the repository to protect source files.')
    if output.exists():
        raise FileExistsError(f'Refusing to overwrite existing output: {output}')
    output.parent.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory(dir=output.parent, prefix='.portfolio-build-') as temp:
        stage = Path(temp) / 'site'
        for relative in PUBLIC_FILES:
            source = (ROOT / relative).resolve()
            if ROOT not in source.parents or not source.is_file():
                raise FileNotFoundError(f'Missing or unsafe public asset: {relative}')
            target = stage / relative
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(source, target)
        os.replace(stage, output)
    return output


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    print(f'Created allowlisted site at {build(args.output)}')
