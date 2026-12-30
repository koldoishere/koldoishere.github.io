import importlib.util, json, tempfile, unittest
from pathlib import Path
from types import SimpleNamespace
spec=importlib.util.spec_from_file_location("tool",Path(__file__).parents[1]/"scripts/tool.py")
tool=importlib.util.module_from_spec(spec); spec.loader.exec_module(tool)
class Tests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root=Path(self.temp.name)
    def invoke(self,data,mode="create"):
        p=self.root/"input"
        p.write_text(json.dumps(data),encoding="utf-8")
        return tool.run(SimpleNamespace(input=str(p),root=str(self.root),mode=mode))
    def assertBad(self,data):
        with self.assertRaises((ValueError,OSError)): self.invoke(data)
    def test_cases(self):
        check=self.invoke
        (self.root/"sample.txt").write_text("hello")
        result=check([{"path":"sample.txt"}])
        self.assertTrue(result["ok"])
        entry=result["entries"][0]
        self.assertEqual(entry["sha256"],"2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824")
        self.assertTrue(check([entry],mode="verify")["ok"])
        self.assertFalse(check([{"path":"sample.txt","sha256":"0"*64}],mode="verify")["ok"])
        self.assertBad([{"path":"../x"}])
        (self.root/"link").symlink_to(self.root/"sample.txt")
        self.assertBad([{"path":"link"}])
    def test_duplicate_json_keys(self):
        p=self.root/"input"
        p.write_text('{"x":1,"x":2}')
        with self.assertRaises(ValueError): tool.load_json(p)

    def test_input_size_limit(self):
        p=self.root/"input"
        p.write_bytes(b"x"*(tool.MAX_BYTES+1))
        with self.assertRaises(ValueError): tool.read_input(p)
