# Australian forum tests

Automated host publishing is retired. The Eva forum workflow runs unit tests and intercepted browser fixtures only. No schedule, live writes or forum credentials are configured in the workflow.

Run the tests from this directory with Python 3.10 or later.

```sh
python -m unittest -v
```

For the browser fixture, install Playwright 1.56.0 and Chrome, then run `EVA_FIXTURE=1 python -m unittest -v test_forms`.
