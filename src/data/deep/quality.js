import { c, d, o } from './h.js';

export default {
  title: 'Testing, Debugging and Quality (A to Z)',
  intro: 'Software testing, unit/integration tests, TDD, debugging aur error handling, practical examples ke saath.',
  chapters: [
    { title: '1. Software Testing', def: 'Software testing checks that software behaves as expected and finds defects early. It spans unit, integration, system and acceptance levels, plus non-functional tests such as performance and security.',
      lines: [
        '## Test pyramid',
        d(`
        /\\  E2E / UI      (kam, dheeme, mehenge)
       /--\\
      / API \\  Integration
     /------\\
    /  Unit  \\  (bahut, tez, sasta)
   /__________\\`),
        '## Types',
        '- **Functional:** unit, integration, system, UAT, regression, smoke/sanity. **Non-functional:** performance/load, security, usability, accessibility, compatibility.',
        '- **Black box** (bina code) vs **white box** (code ke saath). **Manual** vs **automation**.',
        '## Test case design',
        '- **Equivalence partitioning**, **boundary value** (0, 1, max, max+1), negative cases, edge cases, error guessing.',
        c(`
# Boundary: age 18+ allowed
test inputs: 17, 18, 19, 0, -1, 150, "abc", None`),
        '## Testing mindset',
        '- "Kaise tootega?" socho. Requirements se test cases, bug report mein steps/expected/actual/evidence. Risk-based priority.',
        '## Code coverage',
        '- Line/branch coverage; 100% ka matlab bug-free nahi. Critical paths par focus.',
        '> Interview: test pyramid, smoke vs sanity vs regression, verification vs validation. Details ke liye QA guide (Playwright) bhi dekho.',
      ] },
    { title: '2. Unit aur Integration Testing', def: 'Unit tests verify one small piece of code in isolation, using fakes for dependencies. Integration tests verify that several real components, such as code and a database, work together.',
      lines: [
        '## Unit test (pytest)',
        c(`
# calc.py
def discount(price, pct):
    if not 0 <= pct <= 100: raise ValueError("bad pct")
    return round(price * (1 - pct / 100), 2)

# test_calc.py
import pytest
from calc import discount

def test_basic(): assert discount(200, 10) == 180
def test_zero():  assert discount(99.99, 0) == 99.99
def test_invalid():
    with pytest.raises(ValueError): discount(100, 120)

@pytest.mark.parametrize("p,pct,exp", [(100, 50, 50), (80, 25, 60), (10, 100, 0)])
def test_table(p, pct, exp): assert discount(p, pct) == exp`),
        c(`pytest -q`),
        o('6 passed in 0.03s'),
        '## AAA pattern',
        '- **Arrange** (setup), **Act** (call), **Assert** (check). Ek test = ek behaviour. Test naam batata hai kya check ho raha hai.',
        '## Mocks, stubs, fakes',
        c(`
from unittest.mock import Mock
def test_notify():
    mailer = Mock()
    place_order(mailer, "o1")
    mailer.send.assert_called_once_with("o1 placed")`),
        '- **Stub** fixed jawab deta, **mock** calls verify karta, **fake** halka asli (in-memory DB). Sirf boundaries (network, DB, clock) mock karo.',
        '## Fixtures',
        c(`
@pytest.fixture
def client():
    app = create_app(testing=True)
    with app.test_client() as c: yield c`),
        '## Integration test: real DB',
        c(`
def test_create_user(client, db):
    r = client.post("/users", json={"email": "a@x.com"})
    assert r.status_code == 201
    assert db.execute("select count(*) from users").scalar() == 1`),
        '- Testcontainers se real Postgres/Redis container, har test ke baad rollback/cleanup.',
        '## Good tests ki pehchan (FIRST)',
        '- **F**ast, **I**ndependent, **R**epeatable, **S**elf-validating, **T**imely. Flaky tests (time, random, order) theek karo.',
        '## JS (Jest)',
        c(`
test("adds", () => { expect(add(2, 3)).toBe(5) })
test("fetches", async () => { await expect(getUser(1)).resolves.toMatchObject({ id: 1 }) })`),
        '> Interview: unit vs integration, mock vs stub, kya mock nahi karna, flaky test kaise fix.',
      ] },
    { title: '3. Test-Driven Development (TDD)', def: 'Test-driven development is a cycle of writing a failing test first, writing the minimum code to pass it, then refactoring, which produces well-tested code and a simple design.',
      lines: [
        '## Red - Green - Refactor',
        d(`
   +-------> RED: failing test likho
   |                |
   |                v
 REFACTOR <---- GREEN: minimum code se pass
 (saaf karo,    (sirf itna jo test maange)
  tests green)`),
        '## Example: FizzBuzz',
        c(`
# 1) RED
def test_fizz(): assert fizzbuzz(3) == "Fizz"      # NameError / fail
# 2) GREEN
def fizzbuzz(n): return "Fizz"
# 3) next test
def test_buzz(): assert fizzbuzz(5) == "Buzz"      # fail
def fizzbuzz(n):
    if n % 3 == 0 and n % 5 == 0: return "FizzBuzz"
    if n % 3 == 0: return "Fizz"
    if n % 5 == 0: return "Buzz"
    return str(n)
# 4) REFACTOR: duplicate hatao, naam saaf karo, tests green rakho`),
        '## Fayde',
        '- Design testable banta hai, regression safety net, kam debugging, living documentation, over-engineering kam.',
        '## Challenges',
        '- Shuru mein dheema lagta, UI/legacy code mein mushkil, galat tests (implementation se bandhe) fragile.',
        '## Outside-in vs inside-out',
        '- **Classicist (Chicago):** real objects. **Mockist (London):** collaborators mock. **BDD:** Given/When/Then behaviour tests.',
        c(`
Given a cart with 2 items
When the user applies coupon SAVE10
Then total is reduced by 10 percent`),
        '## Practice (code kata)',
        '- FizzBuzz, String Calculator, Roman numerals, Bowling game, Bank account.',
        '> Interview: TDD cycle, TDD ke fayde/nuksan, kab nahi.',
      ] },
    { title: '4. Debugging aur Error Handling', def: 'Debugging is the systematic process of finding and fixing the root cause of a defect. Error handling anticipates failures and responds with clear messages, safe cleanup and recovery instead of crashing.',
      lines: [
        '## Debugging method',
        d(`
 Reproduce -> Isolate (chhota example) -> Hypothesis -> Test (print/debugger/logs)
    -> Fix root cause -> Add regression test -> Verify`),
        '- Error message aur **stack trace** ko upar se padho; last "tumhara" frame dekho. Pichla working version se `git bisect` karo.',
        '## Tools',
        c(`
import pdb
def f(x):
    breakpoint()          # yahan ruk jayega (n, s, c, p var, l)
    return x * 2`),
        '- IDE debugger: breakpoints, step over/into, watch, conditional breakpoint. Browser DevTools (Sources, Network, Console). Logs, profiler, heap snapshot.',
        '## Rubber duck, binary search',
        '- Samasya ko kisi ko (ya duck ko) samjhao. Code ko aadha-aadha karke dekho bug kis hisse mein hai.',
        '## Exceptions sahi tareeke se',
        c(`
import logging
log = logging.getLogger(__name__)

def load_config(path):
    try:
        with open(path) as f:
            return json.load(f)
    except FileNotFoundError:
        log.error("config missing: %s", path); raise
    except json.JSONDecodeError as e:
        raise ValueError(f"bad config {path}: {e}") from e
    finally:
        log.debug("load_config done")`),
        '- **Specific exceptions pakdo** (`except Exception: pass` nahi). Context ke saath re-raise. Resources `with` se close.',
        '## Custom exceptions, retries',
        c(`
class PaymentError(Exception): pass
import time
def retry(fn, tries=3, delay=0.5):
    for i in range(tries):
        try: return fn()
        except ConnectionError:
            if i == tries - 1: raise
            time.sleep(delay * 2 ** i)     # exponential backoff`),
        '## Fail fast, graceful degradation',
        '- Invalid input par jaldi error; kaam na hone par fallback (cache se purana data) ya saaf message. User ko internals mat dikhao, log mein rakho.',
        '## API error response',
        c(`
{ "error": { "code": "NOT_FOUND", "message": "Order 42 not found", "request_id": "r-9f2" } }`),
        '## Common bugs',
        '- Off-by-one, None/null, mutable default, race condition, timezone, floating point, encoding, wrong assumption.',
        '> Interview: bug kaise dhoondte ho, try/except best practices, logging vs print, production bug ka process.',
      ] },
  ],
};
