// ==========================================
// SCADA 监控大屏 - 模拟数据层
// ==========================================

const DataSim = {
  // 数据点当前值
  points: {
    temp:     { value: 125.0, unit: '℃',   min: 0,   max: 200,  alarmHi: 170, alarmLo: 20, warnHi: 155, warnLo: 30 },
    pressure: { value: 0.82,  unit: 'MPa', min: 0,   max: 1.6,  alarmHi: 1.4, alarmLo: 0.1, warnHi: 1.2, warnLo: 0.2 },
    flow:     { value: 42.5,  unit: 'm³/h',min: 0,   max: 80,   alarmHi: 70,  alarmLo: 5,   warnHi: 60,  warnLo: 10 },
    level:    { value: 68.0,  unit: '%',   min: 0,   max: 100,  alarmHi: 95,  alarmLo: 10,  warnHi: 85,  warnLo: 20 },
  },

  // 设备状态
  devices: {
    tank1:   'running',
    pump1:   'running',
    reactor1:'running',
    pump2:   'running',
    tank2:   'running',
    valve1:  'open',
    valve2:  'open',
  },

  // 报警列表
  alarms: [],

  // 事件记录
  events: [],

  // 趋势数据 (最近60个点)
  history: {
    temp:     [],
    pressure: [],
    flow:     [],
    level:    [],
  },

  maxHistory: 60,

  // 更新模拟数据
  update() {
    const now = new Date();
    const ts = now.toTimeString().slice(0, 8);

    // 随机波动
    for (const key of Object.keys(this.points)) {
      const p = this.points[key];
      const noise = (Math.random() - 0.5) * (p.max - p.min) * 0.04;

      // 加入缓慢漂移
      const drift = Math.sin(now.getTime() / 30000 + key.length) * (p.max - p.min) * 0.01;
      p.value = Math.min(p.max, Math.max(p.min, p.value + noise + drift));
      p.value = Math.round(p.value * 100) / 100;

      // 记录趋势
      this.history[key].push({ time: ts, value: p.value });
      if (this.history[key].length > this.maxHistory) {
        this.history[key].shift();
      }
    }

    // 偶尔触发故障模拟 (概率 ~2%)
    if (Math.random() < 0.02) {
      const devKeys = Object.keys(this.devices).filter(k => this.devices[k] === 'running');
      if (devKeys.length > 0) {
        const target = devKeys[Math.floor(Math.random() * devKeys.length)];
        this.setDeviceStatus(target, 'fault');
      }
    }

    // 检查报警条件
    this.checkAlarms(ts);
  },

  checkAlarms(ts) {
    for (const key of Object.keys(this.points)) {
      const p = this.points[key];
      const names = { temp: '温度', pressure: '压力', flow: '流量', level: '液位' };

      if (p.value >= p.alarmHi) {
        this.addAlarm('critical', `${names[key]}过高: ${p.value} ${p.unit}`, ts);
      } else if (p.value <= p.alarmLo) {
        this.addAlarm('critical', `${names[key]}过低: ${p.value} ${p.unit}`, ts);
      } else if (p.value >= p.warnHi) {
        this.addAlarm('warning', `${names[key]}偏高: ${p.value} ${p.unit}`, ts);
      } else if (p.value <= p.warnLo) {
        this.addAlarm('warning', `${names[key]}偏低: ${p.value} ${p.unit}`, ts);
      }
    }
  },

  addAlarm(level, msg, ts) {
    // 去重: 相同消息 30 秒内不重复
    const recent = this.alarms.find(a => a.msg === msg && a.level === level);
    if (recent) return;

    this.alarms.unshift({ level, msg, time: ts });
    this.events.unshift({ time: ts, text: msg });
    if (this.alarms.length > 30) this.alarms.pop();
    if (this.events.length > 50) this.events.pop();
  },

  setDeviceStatus(dev, status) {
    const old = this.devices[dev];
    this.devices[dev] = status;
    const names = {
      tank1:'原料罐', pump1:'P-101', reactor1:'R-201反应釜',
      pump2:'P-102', tank2:'成品罐', valve1:'V-101', valve2:'V-102'
    };
    const labels = { running:'运行', stopped:'停止', fault:'故障', standby:'待机', open:'打开', closed:'关闭' };
    if (old !== status) {
      const ts = new Date().toTimeString().slice(0, 8);
      this.events.unshift({ time: ts, text: `${names[dev]} ${labels[status]}` });
      if (status === 'fault') {
        this.addAlarm('critical', `${names[dev]} 故障停机`, ts);
      }
    }
  },
};

// 初始化趋势历史
for (let i = 0; i < DataSim.maxHistory; i++) {
  const t = new Date(Date.now() - (DataSim.maxHistory - i) * 1000);
  const ts = t.toTimeString().slice(0, 8);
  for (const key of Object.keys(DataSim.points)) {
    const p = DataSim.points[key];
    DataSim.history[key].push({ time: ts, value: p.value });
  }
}
