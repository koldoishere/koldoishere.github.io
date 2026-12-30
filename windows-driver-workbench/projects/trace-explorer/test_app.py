import unittest,tempfile
from pathlib import Path
from app import analyze
from common import read_text, MAX_BYTES
BASE=Path(__file__).parent
GOOD=read_text(BASE/"fixtures"/"good.csv")
BAD=read_text(BASE/"fixtures"/"bad.csv")
class Tests(unittest.TestCase):
    def test_positive(self):
        self.assertEqual(analyze(GOOD)["categories"]["Storage"]["p50"],3)
        self.assertAlmostEqual(analyze(GOOD)["categories"]["Storage"]["p95"],4.8)
        self.assertEqual(analyze(GOOD)["sample_count"],4)
    def test_filter(self):
        self.assertEqual(analyze(GOOD,"Storage")["sample_count"],3)
        self.assertEqual(analyze(GOOD,"Missing")["categories"],{})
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
    def test_units_empty_and_rows(self):
        self.assertEqual(analyze("category,duration_ms\nA,0\nA,8\n")["categories"]["A"], {"count":2,"total":8,"p50":4,"p95":7.6,"max":8})
        for bad in ("category,duration_ms\n", "category,duration_ms\nA,NaN\n", "category,duration_ms\nA,-1\n", "category,duration_ms\nA,1,2\n", "category,duration_ms\nA,\"1"):
            with self.subTest(bad=bad), self.assertRaises((ValueError, __import__("csv").Error)): analyze(bad)
        at_limit="category,duration_ms\n"+"A,1\n"*5000
        self.assertEqual(analyze(at_limit)["sample_count"],5000)
        with self.assertRaises(ValueError): analyze(at_limit+"A,1\n")
if __name__=="__main__": unittest.main()
