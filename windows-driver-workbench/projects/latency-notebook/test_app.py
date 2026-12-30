import unittest,tempfile
from pathlib import Path
from app import analyze
from common import read_text, MAX_BYTES
BASE=Path(__file__).parent
GOOD=read_text(BASE/"fixtures"/"good.csv")
BAD=read_text(BASE/"fixtures"/"bad.csv")
class Tests(unittest.TestCase):
    def test_positive(self):
        g=analyze(GOOD)["groups"]
        self.assertEqual(g["DPC"]["p50"],1000)
        self.assertAlmostEqual(g["DPC"]["p95"],2800)
        self.assertEqual(g["ISR"]["p95"],50)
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
    def test_mixed_units_and_bounds(self):
        tested=analyze("kind,total,unit\nDPC,2,ms\nDPC,500,us\n")
        self.assertEqual(tested["units"],"us")
        self.assertEqual(tested["groups"]["DPC"]["p50"],1250)
        self.assertEqual(tested["groups"]["DPC"]["p95"],1925)
        for row in ("DPC,1,s","DPC,inf,ms","DPC,-1,us","ISR,1000000001,us","Other,1,ms"):
            with self.subTest(row=row), self.assertRaises(ValueError): analyze("kind,total,unit\n"+row+"\n")
if __name__=="__main__": unittest.main()
