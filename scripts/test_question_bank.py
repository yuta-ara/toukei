import unittest
from question_bank import approved, check_bank, digest, lint, select

def question(ident="Q1", text="平均とは何か。"):
    return dict(id=ident, grade="2級", category="記述統計", subcategory="平均",
                type="concept", question=text, answer="算術平均", explanation="合計を個数で割る。",
                tags=["平均"], family_id="記述統計/平均", variant="definition", difficulty="basic")

def review(q, **overrides):
    r = dict(id=q["id"], question_sha256=digest(q), source="data/staging/example.json",
             generator="g", reviewer="r", verdict="approved", blockers=[], reason="独立確認",
             revision_plan="不要", scores=dict(mathematics=30, clarity=15, explanation=20, scope=15, learning=20))
    r.update(overrides)
    return {(q["id"], digest(q)): [r]}

class TestBank(unittest.TestCase):
    def test_new_requires_review(self):
        q = question()
        self.assertTrue(check_bank([q], [], {}))
        self.assertEqual(check_bank([q], [], review(q)), [])
    def test_legacy_unchanged(self):
        q = question()
        self.assertEqual(check_bank([q], [q], {}), [])
        self.assertTrue(check_bank([], [q], {}))
    def test_change_invalidates_review(self):
        q = question()
        changed = dict(q, answer="中央値")
        self.assertFalse(approved(changed, review(q)))
        self.assertTrue(check_bank([changed], [q], review(q)))
    def test_same_reviewer_rejected(self):
        q = question()
        self.assertFalse(approved(q, review(q, reviewer="g")))
    def test_blocker_and_score(self):
        q = question()
        self.assertFalse(approved(q, review(q, blockers=["誤答"])))
        self.assertFalse(approved(q, review(q, scores=dict(mathematics=20, clarity=10, explanation=20, scope=15, learning=20))))
    def test_duplicate(self):
        q, q2 = question(), question("Q2", "平均とは何か。 ")
        self.assertTrue(check_bank([q,q2], [q], review(q2)))
    def test_idempotent(self):
        q = question()
        r = review(q)
        add, _ = select([], [q], r)
        self.assertEqual(add, [q])
        add, _ = select([q], [q], r)
        self.assertEqual(add, [])
    def test_schema(self):
        q = question()
        self.assertEqual(lint([q]), [])
        del q["tags"]
        self.assertTrue(lint([q]))
    def test_formula_type(self):
        q = dict(question(), type="formula", question="標本平均の分散の公式は？", answer="母分散/n")
        self.assertEqual(lint([q]), [])
        self.assertEqual(check_bank([q], [], review(q)), [])
        self.assertTrue(lint([dict(q, type="other")]))
    def test_conflicting_review(self):
        q = question()
        r = review(q)
        r[(q["id"], digest(q))].append(dict(r[(q["id"],digest(q))][0], verdict="rejected"))
        self.assertFalse(approved(q, r))

    def test_audited_legacy_retirement(self):
        q = question()
        r = review(q, verdict="rejected", blockers=["duplicate"])
        self.assertEqual(check_bank([], [q], r, [q], [q]), [])
        self.assertTrue(check_bank([], [q], {}, [q], [q]))
        self.assertTrue(check_bank([], [q], r, [q], [dict(q, answer="changed")]))
        self.assertTrue(check_bank([q], [q], r, [q], [q]))
        self.assertTrue(check_bank([q], [q], r))
        self.assertTrue(check_bank([], [], r, [q], [q]))
    def test_hold_is_not_approved(self):
        q = question()
        r = review(q, verdict="hold", blockers=["needs correction"])
        self.assertEqual(check_bank([], [q], r, [q], [q]), [])
        self.assertFalse(approved(q, r))

if __name__ == "__main__":
    unittest.main()
