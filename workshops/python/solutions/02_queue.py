def queue(tickets):
    pending = [ticket for ticket in tickets if ticket[3] == "open"]
    pending.sort(key=lambda t: (t[1], -t[2]))
    return [ticket[0] for ticket in pending]
