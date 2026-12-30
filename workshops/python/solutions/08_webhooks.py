def reconcile(events):
    seen, latest = {}, {}
    for tenant, asset, version, status in events:
        identity = (tenant, asset)
        delivery = (tenant, asset, version)
        if delivery in seen and seen[delivery] != status:
            raise ValueError("Conflicting statuses for one version")
        seen[delivery] = status
        if identity not in latest or latest[identity][0] < version:
            latest[identity] = (version, status)
    return latest
