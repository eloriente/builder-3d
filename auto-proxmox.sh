#!/bin/bash
# Mantiene Builder 3D al día: este nodo Proxmox escanea y envía proxmox.json cada pocos minutos.
# Ejecutar como root en un nodo Proxmox:
#   bash auto-proxmox.sh usuario@IP_DE_BUILDER /ruta/a/builder-3d [minutos]
# Para quitarlo:  rm /etc/cron.d/builder-3d && rm -r /opt/builder-3d
set -euo pipefail
dest=${1:?"Falta usuario@IP de la máquina donde corre Builder"}
repo=${2:?"Falta la ruta de builder-3d en esa máquina"}
every=${3:-5}
dir=/opt/builder-3d
key=/root/.ssh/builder3d
[[ $every =~ ^[0-9]+$ ]] && (( every >= 1 && every <= 59 )) || { echo "Los minutos van de 1 a 59"; exit 1; }

mkdir -p "$dir" /root/.ssh
curl -fsSL https://raw.githubusercontent.com/eloriente/builder-3d/main/proxmox-scan.py -o "$dir/scan.py"
[[ -f $key ]] || ssh-keygen -q -t ed25519 -N "" -f "$key" -C builder3d
echo "Te pedirá la contraseña de $dest una sola vez:"
ssh-copy-id -i "$key.pub" "$dest"

remote=$(printf '%q' "${repo%/}/live")
cat > "$dir/push.sh" <<PUSH
#!/bin/bash
set -e
python3 $dir/scan.py $dir/proxmox.json
chmod 644 $dir/proxmox.json
ssh -i $key -o BatchMode=yes $(printf '%q' "$dest") "cat > $remote/.tmp && chmod 644 $remote/.tmp && mv $remote/.tmp $remote/proxmox.json" < $dir/proxmox.json
PUSH
chmod 700 "$dir/push.sh"

cat > /etc/cron.d/builder-3d <<CRON
PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
*/$every * * * * root flock -n /run/builder-3d.lock $dir/push.sh > $dir/last.log 2>&1
CRON

"$dir/push.sh"
echo "Listo. Builder se actualiza cada $every minutos (errores en $dir/last.log)."
