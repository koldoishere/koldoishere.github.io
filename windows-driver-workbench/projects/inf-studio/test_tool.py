import unittest
from pathlib import Path
from tool import analyze
HERE = Path(__file__).parent / 'fixtures'
class TestINF(unittest.TestCase):
    def test_valid(self):
        r = analyze((HERE / 'valid.inf').read_text())
        self.assertEqual(r['warnings'], [])
        self.assertEqual(len(r['sections']), 3)
    def test_malformed(self):
        r = analyze((HERE / 'malformed.inf').read_text())
        self.assertEqual({w['line'] for w in r['warnings']}, {0,1,2,4,5,6})
    def test_case_insensitive(self):
        self.assertFalse(analyze('[version]\nCopyFiles=TARGET\n[target]')['warnings'])
    def test_quoted_comment(self):
        r = analyze('[Version]\nkey="a;b" ; c\n[Example] ;comment')
        self.assertFalse(r['warnings'])
        self.assertEqual(r['sections'][0]['entries'], 1)


class TestInputBoundary(unittest.TestCase):
    def test_bounded_read(self):
        from tool import read_bounded
        import tempfile
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp)/"input.txt"
            p.write_bytes(b"hello")
            self.assertEqual(read_bounded(p, 5), "hello")
            with self.assertRaises(ValueError):
                read_bounded(p, 4)

    def test_malformed_encoding(self):
        from tool import read_bounded
        import tempfile
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp)/"input.txt"
            p.write_bytes(b"\xff")
            with self.assertRaises(UnicodeError):
                read_bounded(p, 10)

    def test_nonregular_input(self):
        from tool import read_bounded
        import tempfile
        with tempfile.TemporaryDirectory() as tmp:
            with self.assertRaises(ValueError):
                read_bounded(Path(tmp), 10)

    def test_symlink_input(self):
        from tool import read_bounded
        import tempfile
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp)/"target.txt"
            p.write_bytes(b"data")
            link = Path(tmp)/"linked.txt"
            try:
                link.symlink_to(p)
            except OSError:
                self.skipTest("symlinks unavailable")
            with self.assertRaises(ValueError):
                read_bounded(link, 10)

class TestCommentHandling(unittest.TestCase):
    def test_long_comment(self):
        from tool import strip_comment
        self.assertEqual(strip_comment("[Version]" + ";" * 100000), "[Version]")
    def test_quote_then_comment(self):
        from tool import strip_comment
        self.assertEqual(strip_comment('key="a;b";c'), 'key="a;b"')

if __name__ == '__main__':
    unittest.main()
