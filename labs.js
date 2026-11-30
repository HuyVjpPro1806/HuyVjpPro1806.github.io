const labRepository = 'https://github.com/HuyVjpPro1806/Blue_Team_Lab';

const labs = [
  {
    id: 'codefreeze', title: 'CodeFreeze Lab', date: '2026-11-30', category: 'DFIR',
    path: 'CodeFreeze/CodeFreeze.md', tags: ['Windows', 'Git', 'DFIR'],
    writeupRef: 'c2618d793d94d57b511b0b58c8987ea505b02c9f',
    summary: 'Dựng lại một ca xâm nhập mô phỏng trên Windows bằng lịch sử trình duyệt, event logs và dấu vết Git.',
    evidence: ['Windows and browser artifacts used to establish the incident timeline.', 'Git artifacts used to assess the impact on the developer workflow.']
  },
  {
    id: 'tax-day-byovd', title: 'Tax Day – BYOVD', date: '2026-11-27', category: 'DFIR',
    path: 'Tax Day - BYOVD/Tax Day - BYOVD.md', tags: ['Sysmon', 'Windows', 'BYOVD'],
    summary: 'Dựng timeline một ca điều tra trên Windows, từ tệp tải xuống đến dấu vết Atera, driver và hoạt động của Microsoft Defender.',
    evidence: ["Browser history and Sysmon records used to identify where the file was downloaded from.", "Windows Event Logs and Prefetch used to correlate execution, service installation, and Defender activity."]
  },
  {
    id: 'maromalix', title: 'Maromalix Lab', date: '2026-11-24', category: 'DFIR',
    path: 'Maromalix_Lab/lab_report.md', tags: ['Sysmon', 'Windows', 'Lateral Movement'],
    summary: 'Điều tra nhiều máy trạm Windows bằng browser artifacts, Sysmon và sự kiện đăng nhập để dựng phạm vi ảnh hưởng.',
    evidence: ["Edge history, file download events, and the process tree on the first host.", "Logon events and service artifacts on related workstations."]
  },
  {
    id: 'hidden-tear', title: 'Stolen Time – HiddenTear', date: '2026-11-21', category: 'DFIR',
    path: 'Hidden_Tear/Stolen Time - HiddenTear Lab .md', tags: ['Windows', 'Ransomware'],
    summary: 'Write-up điều tra ransomware HiddenTear trong lab Stolen Time, tập trung vào timeline và dấu vết trên máy bị ảnh hưởng.',
    evidence: ["File and process artifacts associated with the incident.", "Timestamps used to compare activity before and after ransomware detection."]
  },
  {
    id: 'minerhunt', title: 'MinerHunt Lab', date: '2026-11-10', category: 'Threat Hunting',
    path: 'MinerHunt Lab/MinerHunt Lab.md', tags: ['Cryptomining', 'Threat Hunting'],
    summary: 'Truy tìm hoạt động cryptomining trong môi trường lab và tổng hợp dấu hiệu phục vụ rà soát các máy liên quan.',
    evidence: ["Signs of cryptomining in the investigation data.", "A timeline and indicators used to scope the incident."]
  },
  {
    id: 'elasticcase', title: 'ElasticCase', date: '2026-08-16', category: 'SOC Investigation',
    path: 'ElasticCase Lab/ElasticCase Lab.md', tags: ['Elastic', 'Windows', 'PowerShell'],
    summary: 'Phân tích một tệp đáng ngờ bằng Elastic SIEM, đối chiếu cây tiến trình, Registry và sự kiện PowerShell.',
    evidence: ["Windows and Linux telemetry in Elastic SIEM.", "Relationships among files, processes, and Registry changes."]
  },
  {
    id: 'falconeye', title: 'FalconEye', date: '2026-08-16', category: 'Threat Hunting',
    path: 'FalconEye Lab/FalconEye Lab.md', tags: ['Active Directory', 'Splunk', 'Sysmon'],
    summary: 'Rà soát dấu hiệu xâm nhập Active Directory và đối chiếu hoạt động liên quan đến tài khoản, xác thực và leo thang đặc quyền.',
    evidence: ["Active Directory and Sysmon events queried in Splunk.", "DCSync and Pass-the-Hash indicators reviewed against the timeline."]
  },
  {
    id: 'poisoned-pytorch', title: 'Poisoned PyTorch', date: '2026-08-01', category: 'SOC Investigation',
    path: 'Poisoned PyTorch Lab/Poisoned PyTorch Lab.md', tags: ['Splunk', 'Supply Chain', 'Ransomware'],
    summary: 'Điều tra một tình huống supply chain compromise, từ dấu vết liên quan đến Python đến hoạt động trong domain.',
    evidence: ["Splunk and host artifacts used to link Python activity to subsequent events.", "Signs of ransomware preparation within the lab."]
  },
  {
    id: 'ghostconnect-ta583', title: 'GhostConnect – TA583', date: '2026-07-31', category: 'SOC Investigation',
    path: 'GhostConnect _TA583_Lab/GhostConnect - TA583 Lab.md', tags: ['Splunk', 'Phishing', 'PowerShell'],
    summary: 'Điều tra dấu vết phishing bằng browser artifacts và endpoint telemetry, từ liên kết ban đầu đến các hoạt động sau xâm nhập.',
    evidence: ["Browser history and PowerShell events.", "Persistence and exfiltration artifacts correlated in Splunk."]
  },
  {
    id: 'shadowroast', title: 'ShadowRoast', date: '2026-07-25', category: 'Threat Hunting',
    path: 'ShadowRoast Lab/ShadowRoast Lab.md', tags: ['Splunk', 'Active Directory', 'Sysmon'],
    summary: 'Đối chiếu log Windows và Sysmon để dựng lại initial access, dấu vết Registry và hoạt động trong Active Directory.',
    evidence: ["Windows Event Logs and Sysmon events queried in Splunk.", "Registry events and changes related to accounts and privileges."]
  },
  {
    id: 'kerberoasted', title: 'Kerberoasted', date: '2026-07-20', category: 'Threat Hunting',
    path: 'Kerberoasted Lab/Kerberoasted Lab.md', tags: ['Splunk', 'Active Directory', 'Kerberos'],
    summary: 'Thực hành nhận diện Kerberoasting bằng cách phân tích yêu cầu service ticket và bối cảnh xác thực trong domain.',
    evidence: ["Kerberos events from the domain controller and Sysmon telemetry.", "Accounts, source hosts, and ticket request times correlated in Splunk."]
  },
  {
    id: 'boss-of-the-soc-v1', title: 'Boss of the SOC v1', date: '2026-07-19', category: 'SOC Investigation',
    path: 'Boss Of The SOC v1 Lab/Boss Of The SOC v1 Lab.md', tags: ['Splunk', 'Sysmon', 'Ransomware'],
    summary: 'Điều tra website defacement và ransomware trong Splunk bằng cách tương quan web logs với dữ liệu endpoint.',
    evidence: ["Web logs and Sysmon events used to correlate activity across sources.", "A timeline from initial activity through signs of impact."]
  },
  {
    id: 'rhysida', title: 'Rhysida – Vice Society', date: '2026-07-09', category: 'SOC Investigation',
    path: 'Rhysida Lab/README.md', tags: ['Splunk', 'Ransomware', 'Phishing'],
    summary: 'Phân tích timeline sự cố ransomware, từ dấu hiệu phishing và truy cập tài khoản đến lateral movement và tác động.',
    evidence: ["Windows Event Logs and Sysmon events in Splunk.", "Authentication activity compared with artifacts on affected hosts."]
  },
  {
    id: 'tempest', title: 'Tempest', date: '2026-07-09', category: 'Network Forensics',
    path: 'Tempest/README.md', tags: ['Wireshark', 'PCAP', 'Windows'],
    summary: 'Kết hợp PCAP và Windows Event Logs để điều tra tài liệu đáng ngờ và xác định các kết nối C2 trong lab.',
    evidence: ["Wireshark used to inspect related connections and network traffic.", "EvtxECmd, Timeline Explorer, and CyberChef used to correlate data and reconstruct the timeline."]
  }
];
