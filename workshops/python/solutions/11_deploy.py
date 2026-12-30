def waves(dependencies):
    dependents = {service: [] for service in dependencies}
    remaining = {}
    for service, required in dependencies.items():
        unique = set(required)
        remaining[service] = len(unique)
        for prerequisite in unique:
            if prerequisite not in dependencies:
                raise ValueError("Unknown prerequisite")
            dependents[prerequisite].append(service)
    ready = [name for name, count in remaining.items() if count == 0]
    plan, processed = [], 0
    while ready:
        wave, ready = sorted(ready), []
        plan.append(wave)
        processed += len(wave)
        for service in wave:
            for child in dependents[service]:
                remaining[child] -= 1
                if remaining[child] == 0:
                    ready.append(child)
    if processed != len(dependencies):
        raise ValueError("Dependency cycle")
    return plan
