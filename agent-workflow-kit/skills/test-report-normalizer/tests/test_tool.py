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
        p.write_text(data,encoding="utf-8")
        return tool.run(SimpleNamespace(input=str(p),root=str(self.root),mode=mode))
    def assertBad(self,data):
        with self.assertRaises((ValueError,OSError)): self.invoke(data)
    def test_cases(self):
        check=self.invoke
        self.assertEqual(check('<testsuite tests="2"><testcase name="one"/><testcase name="two"><skipped/></testcase></testsuite>')["passed"],1)
        self.assertBad('<testsuite tests="2"><testcase name="one"/></testsuite>')
        self.assertBad('<testsuite/>')
        self.assertBad('<!DOCTYPE testsuite [<!ENTITY a "x">]><testsuite><testcase name="a"/></testsuite>')
        self.assertBad('<testsuite><testcase name="a"><error/><failure/></testcase></testsuite>')
    def test_nested_suite(self):
        result=self.invoke('<testsuites tests="2" failures="1"><testsuite tests="1"><testcase name="ok"/></testsuite><testsuite tests="1" failures="1"><testcase name="bad"><failure/></testcase></testsuite></testsuites>')
        self.assertEqual(result["tests"],2)
        self.assertEqual(result["failures"],1)
        self.assertFalse(result["all_passed"])
    def test_input_size_limit(self):
        p=self.root/"input"
        p.write_bytes(b"x"*(tool.MAX_BYTES+1))
        with self.assertRaises(ValueError): tool.read_input(p)

    def test_hidden_nested_outcome_rejected(self):
        self.assertBad('<testsuite><testcase name="outer"><testcase name="inner"><failure/></testcase></testcase></testsuite>')
        self.assertBad('<testsuite><testcase name="outer"><extension><failure/></extension></testcase></testsuite>')
