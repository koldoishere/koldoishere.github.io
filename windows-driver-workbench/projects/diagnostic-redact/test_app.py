import unittest,tempfile
from pathlib import Path
from app import analyze
from common import read_text, MAX_BYTES
BASE=Path(__file__).parent
GOOD=read_text(BASE/"fixtures"/"good.txt")
BAD=None
class Tests(unittest.TestCase):
    def test_positive(self):
        a=analyze(GOOD)
        self.assertNotIn("Alice",a["text"])
        self.assertNotIn("example.invalid",a["text"])
        self.assertNotIn("0x123456",a["text"])
        self.assertIn("sample diagnostic",a["text"])
        self.assertEqual(a["counts"]["UUID"],1)
    def test_adversarial(self):
        with self.assertRaises(UnicodeError): read_text(BASE/"fixtures"/"bad.txt")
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
    def test_partial_values_removed(self):
        data="Path: C:\\Users\\"+"A"*600+",PrivateTail\nAccount: \"Private Name\"\nPath: D:/Secret/Report\nMessage: retained"
        text=analyze(data)["text"]
        for private in ("PrivateTail","Private Name","Secret/Report","A"*100):
            self.assertNotIn(private,text)
        self.assertIn("Message: retained",text)
    def test_extended_hex(self):
        self.assertNotIn("0x1234567890abcdef01234567",analyze("Address: 0x1234567890abcdef01234567")["text"])
if __name__=="__main__": unittest.main()
