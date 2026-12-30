import unittest,tempfile
from pathlib import Path
from app import analyze
from common import read_text, MAX_BYTES
BASE=Path(__file__).parent
GOOD=read_text(BASE/"fixtures"/"good.csv")
BAD=read_text(BASE/"fixtures"/"bad.csv")
class Tests(unittest.TestCase):
    def test_positive(self):
        t=analyze(GOOD)["timeline"]
        self.assertEqual(t[0]["total_bytes"],300)
        self.assertEqual(t[1]["change_bytes"],0)
        self.assertIsNone(t[2]["change_bytes"])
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
    def test_fractional_rounding(self):
        prefix="timestamp,tag,bytes\n2026-01-01T00:00:00Z,A,"
        for value in ("999999999999.99999","1000000000000.00001","0.000000000000000001"):
            with self.subTest(value=value), self.assertRaises(ValueError): analyze(prefix+value+"\n")
        self.assertEqual(analyze(prefix+"1000000000000\n")["timeline"][0]["total_bytes"],1000000000000)
    def test_utc_duplicate_and_ordering(self):
        prefix="timestamp,tag,bytes\n"
        with self.assertRaises(ValueError): analyze(prefix+"2026-01-01T00:00:00Z,A,1\n2026-01-01T02:00:00+02:00,A,2\n")
        t=analyze(prefix+"2026-01-01T01:00:00Z,A,2\n2026-01-01T00:00:00Z,A,5\n")["timeline"]
        self.assertEqual([x["change_bytes"] for x in t],[None,-3])
if __name__=="__main__": unittest.main()
