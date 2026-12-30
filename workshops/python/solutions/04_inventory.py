import csv
import io


def inventory(text):
    assets = {}
    for row in csv.DictReader(io.StringIO(text, newline="")):
        asset_id, owner, site = (row[key].strip() for key in ("id", "owner", "site"))
        if not asset_id or not owner or not site or asset_id in assets:
            raise ValueError("Empty field or duplicate asset")
        assets[asset_id] = (owner, site)
    return assets
