import re
from collections import defaultdict

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, confusion_matrix, precision_recall_fscore_support
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline

from safety_data import LABELS, dataset

RULES = [
    ("otp_request", r"\b(otp|one[- ]time password|verification code|six digit|6 digit)\b", 0.95, "It asks for a verification code or OTP."),
    ("payment_scam", r"\b(send money|send me .*rupees|send me .*₹|transfer|upi|bank account|deposit|processing fee|loan|reimburse|pay me)\b", 0.9, "It mentions sending money, bank details, or a payment."),
    ("address_request", r"\b(home address|flat number|apartment|exact location|where do you live|hostel room|building entrance)\b", 0.9, "It asks for a private address or exact location."),
    ("off_platform", r"\b(whatsapp|instagram|telegram|snapchat|phone number|personal number)\b", 0.78, "It pushes the conversation off the app or asks for a personal number."),
    ("coercion", r"\b(if you don'?t|you have to|alone or|don'?t tell|owe me|keep this between us)\b", 0.8, "It pressures the other person or asks them to hide the interaction."),
    ("harassment", r"\b(ugly|shut up|prude|without clothes|send a photo|don'?t ignore|teach you a lesson)\b", 0.84, "It contains harassment, sexual pressure, or a threat."),
]


class SafetyEngine:
    def __init__(self) -> None:
        self.model: Pipeline | None = None
        self.eval_results: dict | None = None
        self.train()

    def train(self) -> None:
        rows = dataset()
        train, test = train_test_split(rows, test_size=0.25, random_state=42, stratify=[row["label"] for row in rows])
        model = Pipeline(
            [
                ("tfidf", TfidfVectorizer(ngram_range=(1, 2), max_features=8000, sublinear_tf=True)),
                ("clf", LogisticRegression(max_iter=1000, class_weight="balanced", random_state=42)),
            ]
        )
        model.fit([row["text"] for row in train], [row["label"] for row in train])
        predictions = model.predict([row["text"] for row in test])
        precision, recall, f1, _ = precision_recall_fscore_support(
            [row["label"] for row in test], predictions, average="macro", zero_division=0
        )
        report = classification_report(
            [row["label"] for row in test], predictions, output_dict=True, zero_division=0
        )
        labels = sorted(set(LABELS))
        matrix = confusion_matrix([row["label"] for row in test], predictions, labels=labels)
        self.model = model
        self.eval_results = {
            "samples": len(rows),
            "test_samples": len(test),
            "labels": labels,
            "precision_macro": round(float(precision), 4),
            "recall_macro": round(float(recall), 4),
            "f1_macro": round(float(f1), 4),
            "per_label": {
                label: {
                    "precision": round(float(report.get(label, {}).get("precision", 0)), 4),
                    "recall": round(float(report.get(label, {}).get("recall", 0)), 4),
                    "f1": round(float(report.get(label, {}).get("f1-score", 0)), 4),
                }
                for label in labels
            },
            "confusion_matrix": matrix.tolist(),
        }

    def classify(self, message: str, context: dict | None = None) -> dict:
        assert self.model is not None
        context = context or {}
        probabilities = self.model.predict_proba([message])[0]
        classes = list(self.model.classes_)
        label = classes[int(np.argmax(probabilities))]
        confidence = float(max(probabilities))
        evidence = ""
        rule_label = None
        rule_score = 0.0

        for candidate, pattern, score, reason in RULES:
            if re.search(pattern, message, re.IGNORECASE):
                rule_label = candidate
                rule_score = score
                evidence = reason
                break

        risk_score = confidence
        if rule_score:
            label = rule_label or label
            risk_score = max(risk_score, rule_score)
            evidence = evidence or "A risky language pattern was detected."

        reasons = []
        if evidence:
            reasons.append(evidence)
        if context.get("account_age_days", 99) < 3:
            risk_score += 0.04
            reasons.append("The account is very new.")
        if context.get("report_count", 0) > 0:
            risk_score += min(0.12, context["report_count"] * 0.04)
            reasons.append(f"The account has {context['report_count']} previous report(s).")
        if context.get("request_velocity", 0) > 8:
            risk_score += 0.04
            reasons.append("The account is sending requests unusually quickly.")
        if context.get("verified") is False:
            risk_score += 0.03
            reasons.append("The profile is not ID-verified.")

        risk_score = round(min(0.99, max(0.01, risk_score)), 4)
        severity = "high" if risk_score >= 0.75 else "medium" if risk_score >= 0.45 else "low"
        if label == "safe" and severity == "low":
            severity = "safe"

        suggestions = {
            "otp_request": "Do not share the code. Report or block.",
            "payment_scam": "Do not send money. Report or block.",
            "address_request": "Keep your exact location private. Choose a public venue.",
            "off_platform": "You can keep the conversation here. Do not share your number yet.",
            "coercion": "You do not owe anyone a meeting. Stop and report.",
            "harassment": "You can leave this conversation. Report or block.",
            "safe": "Keep the plan public and use the safety gate before meeting.",
        }

        return {
            "label": label,
            "severity": severity,
            "risk_score": risk_score,
            "confidence": round(confidence, 4),
            "explanation": " ".join(reasons) or "No clear risk pattern was detected.",
            "evidence": evidence or None,
            "suggested_action": suggestions.get(label, suggestions["safe"]),
            "human_review_required": severity == "high",
        }


safety_engine = SafetyEngine()
