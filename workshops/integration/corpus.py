"""Tiny read-only fixtures, intentionally separate from relevance judgments."""
import math
import re
from collections import Counter

TICKETS = {
    101: "VPN connects but private DNS lookups fail.",
    102: "Windows printer queue stuck. Spooler stopped.",
    103: "Dock display blank after reconnecting USB-C.",
    104: "Browser keeps redirecting during SSO login.",
    105: "Laptop reports low disk space after a backup.",
    106: "Second monitor flickers.",
    107: "Can I expense a new office chair?",
}

GUIDES = {
    "K1": ("Private DNS over VPN",
           "Check the VPN resolver assignment and split DNS domains. Compare a known "
           "internal name with an approved public control before changing settings."),
    "K2": ("Windows printer queue",
           "Check the Print Spooler service status. Record queue errors and affected "
           "printer names before coordinating a restart."),
    "K3": ("USB-C dock display",
           "Check display input and supported resolution. Verify the USB-C cable "
           "supports video, then compare with a direct display connection."),
    "K4": ("SSO login loop",
           "Capture the browser redirect chain without tokens. Check the configured "
           "callback address and cookie policy with the identity team."),
    "K5": ("Disk space after backup",
           "Compare filesystem space with visible files. Check for retained backup "
           "snapshots before planning cleanup with the owner."),
    "K6": ("VPN route diagnosis",
           "Check for overlapping address ranges. Compare the expected private "
           "network route against the active VPN routing table."),
    "K7": ("Direct display connection",
           "If a direct connection works, compare the adapter, cable and available "
           "display bandwidth with the workstation specifications."),
    "K8": ("Browser certificate warning",
           "Record the failing hostname, certificate expiry and device clock. "
           "Keep certificate checks enabled while investigating."),
}


def tokens(text):
    """Unique lowercase words. This is a lexical index, not a model tokenizer."""
    return set(re.findall(r"[a-z0-9]+", text.casefold())) - {
        "a", "the", "in", "to", "and", "for", "of", "with", "is", "after",
        "before", "i", "can", "but", "on", "during", "an", "from", "my",
    }


TITLE = {key: tokens(title) for key, (title, _) in GUIDES.items()}
TERM = {key: TITLE[key] | tokens(body) for key, (_, body) in GUIDES.items()}
DF = Counter(word for words in TERM.values() for word in words)


def search(query, limit):
    """Weighted word overlap, positive hits only. Break ties by document ID."""
    query_terms = tokens(query)
    ranked = []
    for key, words in TERM.items():
        matches = sorted(query_terms & words)
        if not matches:
            continue
        # Rare terms carry more weight. Each title match contributes twice.
        score = sum((1 + math.log((1 + len(GUIDES)) / (1 + DF[word])))
                    * (2 if word in TITLE[key] else 1) for word in matches)
        title, excerpt = GUIDES[key]
        ranked.append(dict(id=key, title=title, excerpt=excerpt, matches=matches,
                           score=round(score, 4)))
    return sorted(ranked, key=lambda row: (-row["score"], row["id"]))[:limit]
