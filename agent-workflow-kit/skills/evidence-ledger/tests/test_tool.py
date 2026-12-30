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
        self.assertTrue(check({"claims":[{"id":"a","statement":"tested","status":"verified","sources":[{"reference":"test","observation":"ok"}]}]})["ok"])
        self.assertBad({"claims":[{"id":"a","statement":"test","status":"verified","sources":[]}]})
        self.assertBad({"claims":[]})
        self.assertBad({"claims":[{"id":"x","statement":"a","status":[],"sources":[]}]})
    def test_duplicate_json_keys(self):
        p=self.root/"input"
        p.write_text('{"x":1,"x":2}')
        with self.assertRaises(ValueError): tool.load_json(p)

    def test_input_size_limit(self):
        p=self.root/"input"
        p.write_bytes(b"x"*(tool.MAX_BYTES+1))
        with self.assertRaises(ValueError): tool.read_input(p)
