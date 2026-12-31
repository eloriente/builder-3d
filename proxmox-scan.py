#!/usr/bin/env python3
"""Foto de un Proxmox para Builder 3D (pestaña Proxmox).

Ejecútalo como root en el nodo:  python3 proxmox-scan.py
En un cluster basta con ejecutarlo en un nodo: a los demás entra por SSH como root.
Solo lee: usa pvesh, y `docker ps` e `ip addr` dentro de los LXC y de las VMs con agente invitado.
No recoge variables de entorno, etiquetas ni contraseñas. El archivo sí contiene nombres e IPs internas.
"""
import json
import shlex
import socket
import subprocess
import sys
import time

DOCKER = ["docker", "ps", "-a", "--no-trunc", "--format", "{{json .}}"]
IPS = ["ip", "-4", "-o", "addr", "show", "scope", "global"]
SKIP_NICS = ("docker", "br-", "veth", "cni", "flannel")


def run(cmd, timeout=40, node=None):
    """Ejecuta un comando aquí o, si se indica otro nodo del cluster, por SSH."""
    if node:
        cmd = ["ssh", "-o", "BatchMode=yes", "-o", "ConnectTimeout=8", "-o", f"HostKeyAlias={node}",
               f"root@{node}", shlex.join(cmd)]
    try:
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)
    except (OSError, subprocess.TimeoutExpired):
        return None
    return result.stdout if result.returncode == 0 else None


def pvesh(path, *args):
    out = run(["pvesh", "get", path, *args, "--output-format", "json"])
    return json.loads(out) if out else None


def containers(text):
    found = []
    for line in (text or "").splitlines():
        try:
            c = json.loads(line)
        except ValueError:
            continue
        found.append({"name": c.get("Names", ""), "image": c.get("Image", ""),
                      "state": c.get("State", ""), "ports": c.get("Ports", "")})
    return found


def in_vm(vmid, cmd, node):
    """Ejecuta un comando en la VM con el agente invitado y devuelve su salida."""
    out = run(["qm", "guest", "exec", str(vmid), "--timeout", "30", "--", *cmd], node=node)
    if not out:
        return None
    try:
        data = json.loads(out)
    except ValueError:
        return None
    return data.get("out-data", "") if data.get("exitcode") == 0 else ""


def lxc_ips(text):
    ips = []
    for line in (text or "").splitlines():
        parts = line.split()
        if len(parts) > 3 and not parts[1].startswith(SKIP_NICS):
            ips.append(parts[3].split("/")[0])
    return ips


def vm_ips(vmid, node):
    out = run(["qm", "guest", "cmd", str(vmid), "network-get-interfaces"], node=node)
    try:
        nics = json.loads(out or "[]")
    except ValueError:
        return []
    return [a["ip-address"] for n in nics if not n.get("name", "").startswith(SKIP_NICS + ("lo",))
            for a in n.get("ip-addresses", []) if a.get("ip-address-type") == "ipv4"]


def main():
    resources = pvesh("/cluster/resources")
    if resources is None:
        sys.exit("No se ha podido ejecutar pvesh. ¿Estás en un nodo Proxmox y como root?")
    local = socket.gethostname().split(".")[0]

    nodes = [{"name": r["node"], "status": r.get("status"), "cpu": r.get("cpu", 0), "maxcpu": r.get("maxcpu", 0),
              "mem": r.get("mem", 0), "maxmem": r.get("maxmem", 0)} for r in resources if r.get("type") == "node"]
    storage, seen = [], set()
    for r in resources:
        if r.get("type") != "storage":
            continue
        key = r.get("storage") if r.get("shared") else (r.get("node"), r.get("storage"))
        if key not in seen:
            seen.add(key)
            storage.append({"name": r.get("storage"), "node": r.get("node"),
                            "used": r.get("disk", 0), "total": r.get("maxdisk", 0)})

    guests, reachable = [], {}
    found = [r for r in resources if r.get("type") in ("qemu", "lxc") and not r.get("template")]
    for r in sorted(found, key=lambda r: r["vmid"]):
        g = {"id": r["vmid"], "name": r.get("name", str(r["vmid"])), "type": "vm" if r["type"] == "qemu" else "lxc",
             "node": r.get("node"), "status": r.get("status"), "cpu": r.get("cpu", 0), "maxcpu": r.get("maxcpu", 0),
             "mem": r.get("mem", 0), "maxmem": r.get("maxmem", 0), "maxdisk": r.get("maxdisk", 0),
             "ips": [], "docker": [], "note": ""}
        print(f"· {g['id']} {g['name']}", file=sys.stderr)
        if g["status"] == "running":
            node = None if g["node"] == local else g["node"]
            if node and node not in reachable:
                reachable[node] = run(["true"], 15, node) is not None
            if node and not reachable[node]:
                g["note"] = f"No se llega por SSH a {node}: ejecuta el script en ese nodo."
            elif g["type"] == "lxc":
                prefix = ["pct", "exec", str(g["id"]), "--"]
                g["ips"] = lxc_ips(run(prefix + IPS, node=node))
                g["docker"] = containers(run(prefix + DOCKER, node=node))
            elif run(["qm", "agent", str(g["id"]), "ping"], 15, node) is None:
                g["note"] = "Sin agente invitado (qemu-guest-agent): no se ven sus contenedores."
            else:
                g["ips"] = vm_ips(g["id"], node)
                g["docker"] = containers(in_vm(g["id"], DOCKER, node))
        guests.append(g)

    scan = {"app": "builder-3d-proxmox", "version": 1, "date": time.strftime("%Y-%m-%d %H:%M"),
            "nodes": nodes, "guests": guests, "storage": storage}
    path = sys.argv[1] if len(sys.argv) > 1 else "proxmox.json"
    with open(path, "w", encoding="utf-8") as f:
        json.dump(scan, f, ensure_ascii=False, indent=1)
    total = sum(len(g["docker"]) for g in guests)
    print(f"Listo: {path} ({len(guests)} VMs y LXC, {total} contenedores). Impórtalo en la pestaña Proxmox.")


if __name__ == "__main__":
    main()
