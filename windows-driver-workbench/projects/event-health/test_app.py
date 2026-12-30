import unittest,tempfile
from pathlib import Path
from app import analyze
from common import read_text, MAX_BYTES
BASE=Path(__file__).parent
GOOD=read_text(BASE/"fixtures"/"good.csv")
BAD=read_text(BASE/"fixtures"/"bad.csv")
class Tests(unittest.TestCase):
    def test_positive(self):
        a=analyze(GOOD)
        self.assertEqual(a["by_utc_day"],{"2026-01-02":2})
        self.assertEqual(a["severity"]["unknown"],1)
        self.assertEqual(analyze('[{"timestamp":"2026-01-01T00:00:00Z","severity":"corrected","source":"Anon"}]')["count"],1)
    def test_duplicate_json_key(self):
        with self.assertRaises(ValueError): analyze('[{"timestamp":"2026-01-01T00:00:00Z","severity":"corrected","source":"Anon","source":"Other"}]')
    def test_adversarial(self):
        with self.assertRaises((ValueError,TypeError,OverflowError,UnicodeError)): analyze(BAD)
    def test_bounded_file(self):
        with tempfile.TemporaryDirectory() as temp:
            p=Path(temp)/"big"; p.write_bytes(b"x"*(MAX_BYTES+1))
            with self.assertRaises(ValueError): read_text(p)
    def test_symlink_rejected(self):
        with tempfile.TemporaryDirectory() as temp:
            p=Path(temp)/"link"
            try: p.symlink_to(BASE/"fixtures")
            except (OSError,NotImplementedError): self.skipTest("Symlink creation unavailable.")
            with self.assertRaises(ValueError): read_text(p)
    def test_directory_rejected(self):
        with self.assertRaises(ValueError): read_text(BASE)
    def test_analyze_input_limit(self):
        with self.assertRaises(ValueError): analyze("x"*(MAX_BYTES+1))
        with self.assertRaises(ValueError): analyze("é"*(MAX_BYTES//2+1))
    def test_json_validation_and_utc(self):
        import json
        row={"timestamp":"2026-01-02T00:30:00+02:00","source":"Anon","severity":"uncorrected"}
        self.assertEqual(analyze(json.dumps([row]))["by_utc_day"],{"2026-01-01":1})
        for bad in ([],[dict(row,source=123)],[dict(row,severity="other")],[dict(row,timestamp="2026-01-02T00:30:00")],[dict(row,extra="field")]):
            with self.subTest(bad=bad), self.assertRaises(ValueError): analyze(json.dumps(bad))
        rows="timestamp,severity,source\n"+"2026-01-01T00:00:00Z,unknown,A\n"*5000
        self.assertEqual(analyze(rows)["count"],5000)
        with self.assertRaises(ValueError): analyze(rows+"2026-01-01T00:00:00Z,unknown,A\n")
if __name__=="__main__": unittest.main()
