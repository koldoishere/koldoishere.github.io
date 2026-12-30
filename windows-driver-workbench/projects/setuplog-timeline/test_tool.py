import unittest,json
from pathlib import Path
from tool import timeline
HERE=Path(__file__).parent/'fixtures'
class TestTimeline(unittest.TestCase):
    def test_clean(self):
        r=timeline((HERE/'clean.txt').read_text())
        self.assertEqual(r['counts'],{'errors':1,'warnings':1})
        self.assertEqual(len(r['sections']),2)
        self.assertFalse(r['review_notes'])
    def test_malformed(self):
        r=timeline((HERE/'malformed.txt').read_text())
        self.assertEqual(len(r['review_notes']),3)
        self.assertIsNone(r['sections'][0]['start'])
    def test_redaction(self):
        self.assertNotIn('secret',json.dumps(timeline('>>> [secret]\n!!! secret')))
    def test_reversed(self):
        r=timeline('>>> [demo]\n>>> Section start 2026/01/01 12:01:00\n<<< Section end 2026/01/01 12:00:00')
        self.assertEqual(len(r['review_notes']),1)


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
