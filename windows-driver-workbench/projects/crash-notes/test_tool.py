import unittest,json
from pathlib import Path
from tool import count
HERE=Path(__file__).parent/'fixtures'
class TestCrash(unittest.TestCase):
    def test_count(self):
        r=count((HERE/'summaries.txt').read_text())
        self.assertEqual(r['summaries'],2)
        self.assertEqual(r['counts']['BUGCHECK_CODE'],{'0x1':2})
        self.assertEqual(r['missing_or_omitted']['SYMBOL_STATUS'],1)
    def test_malformed(self):
        r=count((HERE/'malformed.txt').read_text())
        self.assertEqual(len(r['review_notes']),5)
        self.assertEqual(r['counts']['SUMMARY_STATUS'],{'incomplete':1})
    def test_omit_raw(self):
        s=json.dumps(count((HERE/'malformed.txt').read_text()))
        self.assertNotIn('secret',s)
        self.assertNotIn('hidden/path.sys',s)
    def test_no_records(self):
        self.assertEqual(count('')['summaries'],0)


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

if __name__=='__main__':
    unittest.main()
