import { c, o } from './h.js';

// "Linux" guide ko deep karne wala extra content
export default {
  more: {
    '1.': [
      '## Linux kaise bana hua hai',
      '- **Kernel** hardware aur processes ko sambhalta hai; **distro** = kernel + tools + package manager (Ubuntu/Debian `apt`, RHEL/Fedora `dnf`, Alpine `apk`, Arch `pacman`). Servers par Ubuntu/Debian/RHEL aur containers me Alpine common hain.',
      '- **"Everything is a file":** devices (`/dev/sda`), processes (`/proc/<pid>`), kernel settings (`/sys`) sab file ki tarah padhe ja sakte hain.',
      c(`/        root
/etc      config files (nginx.conf, passwd, hosts)
/var      badalta data: /var/log (logs), /var/lib (DB data)
/home     users ke folders
/usr      programs aur libraries,  /usr/bin, /usr/local
/tmp      temporary (reboot par saaf)
/proc /sys   kernel/process info (virtual)
/dev      devices,  /dev/null (sab nigal leta hai)
/opt      third-party software`),
      '- **Shell** (bash/zsh) command samajhta hai. `man ls`, `ls --help`, `tldr tar` se madad. Tab-completion aur `Ctrl+R` (history search), `Ctrl+C` (rok), `Ctrl+L` (clear), `!!` (pichhla command).',
      '- **Command ka format:** `command [options] [arguments]`, jaise `ls -la /var/log`. Short (`-l`) aur long (`--all`) options.',
    ],
    '2.': [
      '## Files ke saath roz ke kaam',
      c(`ls -lah                      # long, hidden, human-readable sizes
cp -r src/ backup/           # copy (recursive)
mv old.txt new.txt           # rename ya move
rm -rf build/                # DELETE (undo nahi!) -- path 2 baar padho
mkdir -p a/b/c               # beech ke folders bhi
touch f.txt                  # khali file / time update
find . -name "*.log" -mtime +7 -size +10M     # 7 din purani, 10MB+ logs
find . -name "*.tmp" -delete
du -sh * | sort -h           # kaun sa folder kitna bhaari
df -h                        # disk ka khali space
ln -s /opt/app/current app   # symlink (shortcut)`),
      '- **Hard link vs symlink:** hard link same inode (delete original par bhi data rehta), symlink path ka pointer (original hate to toot-ta hai).',
      '- Wildcards: `*` kuch bhi, `?` ek char, `[a-c]`, `{a,b}` (`cp file.{txt,bak}`). Quote karo jab spaces ho: `"my file.txt"`.',
      c(`cat f.txt | head -20       # ya  head -n 20 f.txt
tail -f /var/log/syslog      # live log follow
tail -n 100 app.log | less   # less me scroll/search (/ se)
wc -l f.txt                  # lines count
file x ; stat x ; readlink -f x`),
      '- `rm` ke liye alias `rm -i` ya `trash-cli` safe rakhta hai. Production me `rm -rf /` jaisi galtiyon se bachne ke liye variables ko double-check karo (`rm -rf "$DIR"/*` jab `$DIR` khali ho to `/` ban jata hai!). Script me `set -u` lagao.',
    ],
    '3.': [
      '## Permissions ko octal aur numbers me samjho',
      c(`-rwxr-xr--  1 raj dev  1204 Jul 15 app.sh
 |||||||||
 ||| |||  others: r--  (4)
 |||  group: r-x  (5)
 owner: rwx  (7)           ->  chmod 754 app.sh`),
      '- r=4, w=2, x=1. Owner/group/others ke liye jod lo: `7` = rwx, `6` = rw-, `5` = r-x, `4` = r--. Common: `644` files, `755` scripts/dirs, `600` private keys (SSH me zaroori), `700` private dir.',
      c(`chmod +x deploy.sh         # execute do
chmod 600 ~/.ssh/id_ed25519
chmod -R 755 public/
chown -R www-data:www-data /var/www
sudo chown raj:dev file`),
      '- **Directory par x** = andar jaane ki ijazat, **r** = list karne ki. **umask** (022) naye files ki default permission tay karta hai.',
      '- **Special bits:** setuid (`4755`, owner ke haq se chalao, `passwd`), setgid (shared group dirs), **sticky bit** (`1777` `/tmp`: apni hi file hata sakte ho).',
      c(`id                        # uid, gid, groups
sudo adduser deploy
sudo usermod -aG docker deploy     # group me jodo
sudo visudo                        # sudo rules (seedha /etc/sudoers mat edit karo)
su - deploy ; whoami ; groups`),
      '- **Least privilege:** root se kaam mat karo, app ke liye alag service user. `sudo` log hota hai, root login (SSH) band rakho.',
      '- Permission denied debug: `ls -ld` path ke har folder par, `namei -l /path/to/file`, aur SELinux/AppArmor (`getenforce`).',
    ],
    '4.': [
      '## Text processing: grep, sed, awk, pipes',
      '- **Pipe `|`** ek command ka output doosre ka input. **Redirect:** `>` overwrite, `>>` append, `2>` errors, `2>&1` dono, `< file` input. `/dev/null` me bhejo jo chahiye nahi.',
      c(`cmd > out.txt 2> err.txt
cmd > all.txt 2>&1          # stdout + stderr ek file me
cmd 2>/dev/null             # errors chhupao
echo "line" | tee -a f.txt  # screen par bhi, file me bhi`),
      '- **grep:** `grep -rn "TODO" src/` (recursive, line no.), `-i` ignore case, `-v` ulta, `-c` count, `-E` regex, `-A3 -B3` context.',
      c(`# Sample access.log:
# 10.0.0.1 - - [15/Jul] "GET /a HTTP/1.1" 200 512
# 10.0.0.2 - - [15/Jul] "GET /b HTTP/1.1" 404 128
# 10.0.0.1 - - [15/Jul] "POST /c HTTP/1.1" 500 64

awk '{print $1}' access.log | sort | uniq -c | sort -rn | head      # top IPs
awk '$9 >= 500' access.log | wc -l                                  # 5xx count
grep -E " (4|5)[0-9]{2} " access.log | awk '{print $9}' | sort | uniq -c
sed -i 's/localhost/db.internal/g' config.ini                      # in-place replace
sed -n '10,20p' file                                               # lines 10-20
cut -d, -f1,3 data.csv ; sort -t, -k2 -n data.csv ; tr 'a-z' 'A-Z'
find . -name "*.log" | xargs gzip`),
      '- **awk** columns par kaam karta hai (`$1`, `$NF`, `-F,` delimiter). **sed** stream editor (substitute `s/old/new/g`). **jq** JSON ke liye (`curl api | jq ".items[].name"`).',
      '- Pattern: `sort | uniq -c | sort -rn | head` = "kya sabse zyada aaya" ka Swiss-army knife.',
    ],
    '5.': [
      '## Processes, signals aur performance dekhna',
      c(`ps aux | grep nginx          # sab processes
ps -ef --forest                 # tree
top / htop                      # live: CPU, memory, load
pgrep -f myapp ; pkill -f myapp
kill 1234          # SIGTERM (15): polite, cleanup karne do
kill -9 1234       # SIGKILL: turant (cleanup nahi) -- aakhri hathiyar
kill -HUP 1234     # config reload (kai daemons me)
nohup ./job.sh &   # logout par bhi chale ;  jobs, fg, bg`),
      '- **Load average** (`uptime`: 1, 5, 15 min): runnable + waiting processes ka average. Cores ke barabar sahi, usse zyada = overload.',
      c(`free -h                  # memory: available dekho (free nahi)
vmstat 1                 # r (run queue), si/so (swap), wa (IO wait)
iostat -x 1              # disk util, await
ss -tulpn                # kaun si port kis process ne khol rakhi
lsof -i :8080            # is port par kaun
lsof +L1                 # delete ho chuki par khuli files (disk full ka raaz)
dmesg -T | tail          # kernel messages (OOM killer yahin dikhta hai)`),
      '- **High CPU?** `top` me process dhundo, `%us` (user) vs `%sy` (system) vs `%wa` (IO wait). **High memory?** `ps aux --sort=-%mem | head`; "available" kam aur swap use badh raha to problem; **OOM killer** process maar deta hai (`dmesg | grep -i kill`).',
      '- **Zombie** (defunct) = khatam ho chuka par parent ne `wait()` nahi kiya. **Orphan** = parent mar gaya, init adopt karta hai. `strace -p PID` syscalls dikhata hai, `perf`/`pidstat` profiling ke liye.',
      '- **USE method:** har resource (CPU, memory, disk, network) ke liye Utilization, Saturation, Errors dekho.',
    ],
    '6.': [
      '## Networking debug ka checklist',
      c(`ip a                          # IP addresses ;  ip r  (routes)
ping -c 4 8.8.8.8             # network reachable? (IP se)
ping -c 4 google.com          # DNS bhi chal raha?
dig +short example.com        # DNS answer ;  dig @8.8.8.8 example.com
curl -I https://example.com   # sirf headers
curl -v --max-time 5 http://localhost:8080/health
curl -s -o /dev/null -w "%{http_code} %{time_total}s\\n" https://example.com
ss -tulpn                     # listening ports
nc -zv host 5432              # port khula hai? (TCP connect test)
traceroute example.com / mtr  # raste me kahan atakta hai
sudo tcpdump -i eth0 port 80  # packets dekho`),
      '- **"Site nahi khul rahi" ka tarika (neeche se upar):** 1) local IP/route? (`ip a`, `ip r`) 2) gateway/internet? (`ping 8.8.8.8`) 3) DNS? (`dig`) 4) port reachable? (`nc -zv`) 5) service sun rahi? (`ss -tulpn` server par) 6) firewall (`ufw status`, security group) 7) app log.',
      '- **Firewall:** `ufw allow 22,80,443/tcp; ufw enable` (Ubuntu), `iptables`/`nftables` neeche, cloud me security groups. `0.0.0.0` (sab interfaces) vs `127.0.0.1` (sirf local): app local par bind ho to bahar se nahi dikhegi.',
      '- **SSH:** `ssh -i key user@host`, `ssh-copy-id`, `~/.ssh/config` me Host alias, `-L 5432:db:5432` (port forward/tunnel), password login band + keys only, `fail2ban`. `scp`/`rsync -avz --delete src/ host:/dst/` (rsync tez, resume).',
    ],
    '7.': [
      '## Packages aur systemd services',
      c(`sudo apt update && sudo apt install -y nginx
apt search / apt show nginx ; apt list --upgradable
sudo apt remove nginx ; sudo apt autoremove
dpkg -l | grep nginx ; which nginx`),
      '- **systemd:** services ko start/stop/restart aur boot par chalu rakhta hai, logs `journald` me.',
      c(`sudo systemctl status nginx
sudo systemctl start|stop|restart|reload nginx
sudo systemctl enable --now nginx      # boot par + abhi
journalctl -u nginx -f                 # us service ke live logs
journalctl -u nginx --since "10 min ago" -p err`),
      c(`# /etc/systemd/system/myapp.service
[Unit]
Description=My App
After=network.target

[Service]
User=deploy
WorkingDirectory=/opt/myapp
EnvironmentFile=/etc/myapp.env
ExecStart=/opt/myapp/venv/bin/uvicorn main:app --port 8000
Restart=on-failure
RestartSec=3

[Install]
WantedBy=multi-user.target

# phir:  sudo systemctl daemon-reload && sudo systemctl enable --now myapp`),
      '- `Restart=on-failure` se crash par apne aap uthta hai. Config badalne par `daemon-reload`. `systemctl --failed` se failed services.',
    ],
    '8.': [
      '## Bash scripting: safe aur kaam ka',
      c(`#!/usr/bin/env bash
set -euo pipefail           # error par ruko, undefined var par ruko, pipe me fail pakdo
IFS=$'\\n\\t'

LOG=/var/log/backup.log
SRC="\${1:?usage: backup.sh <dir>}"      # argument zaroori
DEST="/backups/$(basename "$SRC")-$(date +%F).tar.gz"

log() { echo "[$(date '+%F %T')] $*" | tee -a "$LOG"; }
trap 'log "FAILED at line $LINENO"' ERR

[[ -d "$SRC" ]] || { log "no such dir: $SRC"; exit 1; }
log "backup start: $SRC"
tar -czf "$DEST" -C "$(dirname "$SRC")" "$(basename "$SRC")"
find /backups -name "*.tar.gz" -mtime +14 -delete      # 14 din se purane hatao
log "done: $(du -h "$DEST" | cut -f1)"`),
      '- **Hamesha quote karo** `"$var"` (spaces/globbing se bachne ke liye). `[[ ]]` `[ ]` se behtar. `$(cmd)` command substitution. `$?` last exit code (0 = success). `$#` args count, `$@` sab args.',
      c(`for f in *.csv; do echo "$f: $(wc -l < "$f")"; done
while read -r line; do echo "got $line"; done < list.txt
if [[ -f /etc/os-release ]]; then . /etc/os-release; echo "$NAME"; fi
case "$1" in start) run ;; stop) halt ;; *) echo usage ;; esac
fn() { local x=$1; echo $((x * 2)); }       # local variable, arithmetic`),
      '- Script me paths absolute rakho ya `cd "$(dirname "$0")"`. `shellcheck script.sh` se bugs pakdo. Jab logic bhaari ho jaye to Python use karo.',
    ],
    '9.': [
      '## Cron, disk aur troubleshooting runbook',
      c(`crontab -e
# m  h  dom mon dow   command
  0  2   *   *   *    /opt/scripts/backup.sh >> /var/log/backup.log 2>&1
*/5  *   *   *   *    /opt/scripts/healthcheck.sh
  0  9   *   *  1-5   /opt/scripts/report.sh        # Mon-Fri 9 baje`),
      '- Cron me **PATH chhota** hota hai: full paths do, env set karo, output log karo, overlapping runs ke liye `flock`. Time zone server ka. Modern alternative: systemd timers.',
      '- **Backup:** 3-2-1 rule (3 copies, 2 media, 1 offsite). `rsync`, `tar`, DB dump (`pg_dump`), object storage. **Restore test** karo: untested backup backup nahi hai.',
      '## "Disk full" runbook',
      c(`df -h                           # kaun sa filesystem full
df -i                           # inodes khatam? (bahut chhoti files)
sudo du -xh / --max-depth=1 | sort -h | tail
sudo du -ah /var/log | sort -h | tail
journalctl --vacuum-size=200M    # journal chhota
sudo lsof +L1                    # delete par process ne file khuli rakhi (service restart)
docker system df ; docker system prune   # containers ka kachra`),
      '- **Logs rotate:** `logrotate` (`/etc/logrotate.d/`) size/age ke hisab se compress aur purge.',
      '## "Server slow hai" runbook',
      '- `uptime` (load) -> `top` (CPU/mem/IO wait) -> `free -h` -> `iostat -x 1` -> `ss -s`/`netstat` (connections) -> app/DB logs aur slow queries -> `dmesg` (OOM). Ek-ek karke resource ko USE method se check karo.',
    ],
    '10.': [
      '## Hardening aur interview Q&A',
      '- **Server hardening:** updates (`unattended-upgrades`), SSH keys only + root login band + port/fail2ban, firewall default deny, sirf zaroori ports/services, non-root app users, sudo audit, time sync (chrony), logs central, backups.',
      '- **Q: Process aur thread ka farak?** Alag memory space vs shared. **Q: Zombie process?** Khatam par parent ne reap nahi kiya.',
      '- **Q: Load average vs CPU usage?** Load = queue me chalne/IO ke intezaar wale tasks ka average; CPU% sirf busy time.',
      '- **Q: kill vs kill -9?** SIGTERM cleanup ka mauka deta hai; SIGKILL kernel turant maarta hai, catch nahi hota.',
      '- **Q: Hard vs soft link?** Inode vs path. **Q: Port kaun use kar raha?** `ss -tulpn` / `lsof -i :PORT`.',
      '- **Q: 777 kyun galat?** Sab ko write/execute; least privilege toot-ta hai.',
      '- **Q: File ke 1 line wale logs me error count?** `grep -c ERROR app.log`. **Q: Top 10 IPs?** `awk ... | sort | uniq -c | sort -rn | head`.',
      '- **Q: Server par login nahi ho raha SSH?** Network (`nc -zv host 22`), sshd chal raha, key permissions (`600`), `~/.ssh/authorized_keys`, server `journalctl -u ssh`, firewall/security group.',
    ],
  },
  add: [
    {
      title: '11. 25 commands jo roz kaam aate hain (real scenarios ke saath)',
      def: 'Day-to-day Linux operations reduce to a handful of commands for files, processes, logs, network and disk, combined through pipes; knowing which command answers which question is what interviews and on-call work test.',
      lines: [
        '## Sawaal -> command',
        '- **Kaun si process port 8080 le rahi?** `ss -tulpn | grep 8080` ya `lsof -i :8080`',
        '- **Sabse bhaari 5 folders?** `du -sh * | sort -rh | head -5`',
        '- **Pichhle 1 ghante ke errors?** `journalctl -u app --since "1 hour ago" -p err`',
        '- **Log me "timeout" kitni baar?** `grep -c timeout app.log`',
        '- **Live log follow aur filter?** `tail -f app.log | grep --line-buffered ERROR`',
        '- **Memory kaun kha raha?** `ps aux --sort=-%mem | head -5`',
        '- **Kaun si process CPU kha rahi?** `top -o %CPU` ya `ps aux --sort=-%cpu | head -5`',
        '- **Kisi file me text ko replace sab files me?** `grep -rl old . | xargs sed -i "s/old/new/g"`',
        '- **100MB+ files?** `find / -type f -size +100M 2>/dev/null`',
        '- **File ka checksum?** `sha256sum file`',
        '- **Folder compress / extract?** `tar -czf out.tgz dir/` aur `tar -xzf out.tgz -C /dest`',
        '- **Do servers ke beech copy?** `rsync -avz --progress dir/ user@host:/path/`',
        '- **Service ka status aur logs?** `systemctl status app` + `journalctl -u app -f`',
        '- **Bina restart config reload?** `systemctl reload nginx` ya `kill -HUP PID`',
        '- **User banao aur sudo do?** `adduser x; usermod -aG sudo x`',
        '- **SSH key banao?** `ssh-keygen -t ed25519 -C "me@laptop"`',
        '- **Env variable set (permanent)?** `~/.bashrc` me `export FOO=bar`; service ke liye systemd `Environment=`',
        '- **Command kitna time leta hai?** `time cmd`',
        '- **Repeat karo har 2 sec?** `watch -n 2 "df -h"`',
        '- **Kaun logged in?** `who`, `last -n 10`, `w`',
        '- **Kitni der se chal raha server?** `uptime -p`',
        '- **Open files limit (too many open files)?** `ulimit -n` aur `/etc/security/limits.conf` ya systemd `LimitNOFILE`',
        '- **DNS check?** `dig +short example.com`',
        '- **HTTP API test with timing?** `curl -s -o /dev/null -w "%{http_code} %{time_total}s\\n" URL`',
        '- **Pehle 10 / aakhri 10 lines?** `head`, `tail`',
        '## Ek mini incident (practice)',
        c(`# Alert: "API 502". Server par ssh ke baad:
systemctl status api                 # failed?
journalctl -u api --since "15 min ago" | tail -50     # MemoryError / OOM?
dmesg -T | grep -i "killed process"   # OOM killer ne maara?
free -h ; df -h                      # memory/disk
sudo systemctl restart api           # turant raahat
# Root cause: memory leak -> limit set karo (MemoryMax=), alert lagao, fix code`),
        '> Har command ko apne laptop (WSL/VM) par ek baar chalao. Production par seedha seekhna mat.',
      ],
    },
  ],
};
