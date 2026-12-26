"""Compile and run Yukti lesson examples with installed local toolchains.

Run from the project root: python tests/verify_examples.py
Requires Node, Python, Java (javac/java), GCC and G++ on PATH.
"""
import concurrent.futures
import json
import pathlib
import shutil
import subprocess
import tempfile

ROOT = pathlib.Path(__file__).resolve().parents[1]


def execute(command, cwd):
    return subprocess.run(command, cwd=cwd, check=True, capture_output=True,
                          text=True, timeout=40).stdout.strip()


def verify(job):
    topic, expected, variant = job
    language, code = variant['language'], variant['text']
    with tempfile.TemporaryDirectory(prefix='yukti-code-check-') as work:
        folder = pathlib.Path(work)
        if language == 'JavaScript':
            result = execute(['node', '-e', code], folder)
        elif language == 'Python':
            (folder / 'example.py').write_text(code, encoding='utf-8')
            result = execute(['python', 'example.py'], folder)
        elif language == 'Java':
            (folder / 'Main.java').write_text(code, encoding='utf-8')
            execute(['javac', 'Main.java'], folder)
            result = execute(['java', 'Main'], folder)
        elif language in ('C', 'C++'):
            cpp = language == 'C++'
            source = 'example.cpp' if cpp else 'example.c'
            (folder / source).write_text(code, encoding='utf-8')
            output = folder / 'example.exe'
            execute(['g++' if cpp else 'gcc', '-std=c++14' if cpp else '-std=c11', source, '-o', str(output)], folder)
            result = execute([str(output)], folder)
        else:
            raise ValueError(f'Unknown language: {language}')
        if result != expected.strip():
            raise AssertionError(f'{topic} ({language}): expected {expected!r}, got {result!r}')
    return topic, language


def main():
    required = ('node', 'python', 'javac', 'java', 'gcc', 'g++')
    missing = [name for name in required if not shutil.which(name)]
    if missing:
        raise SystemExit('Missing toolchains: ' + ', '.join(missing))
    data = json.loads(execute(['node', '--input-type=module', '-e',
                              "import {multilingualExamples} from './server/multi-language.js'; console.log(JSON.stringify(multilingualExamples))"], ROOT))
    jobs = [(topic, sample['expected'], variant) for topic, sample in data.items() for variant in sample['variants']]
    failures = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        futures = {pool.submit(verify, job): (job[0], job[2]['language']) for job in jobs}
        for future in concurrent.futures.as_completed(futures):
            try:
                future.result()
            except Exception as error:
                failures.append((futures[future], str(error)))
    for name, error in failures:
        print(name, error)
    print(f'{len(jobs)-len(failures)}/{len(jobs)} programs passed')
    if failures:
        raise SystemExit(1)


if __name__ == '__main__':
    main()
