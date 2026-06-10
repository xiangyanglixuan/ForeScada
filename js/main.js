// ==========================================
// SCADA 监控大屏 - 主控制模块
// ==========================================

var $ = function (sel) { return document.querySelector(sel); };

// ---------- 报警列表 ----------
function updateAlarms() {
  var list = $('#alarmList');
  var alarms = DataSim.alarms;

  var critCount = alarms.filter(function (a) { return a.level === 'critical'; }).length;
  var warnCount = alarms.filter(function (a) { return a.level === 'warning'; }).length;
  var infoCount = alarms.filter(function (a) { return a.level === 'info'; }).length;
  $('#badgeCritical').textContent = '紧急 ' + critCount;
  $('#badgeWarning').textContent  = '警告 ' + warnCount;
  $('#badgeInfo').textContent     = '提示 ' + infoCount;

  if (alarms.length === 0) {
    list.innerHTML = '<li class="alarm-empty">暂无报警</li>';
    return;
  }
  list.innerHTML = alarms.slice(0, 15).map(function (a) {
    return '<li class="' + a.level + '"><span>' + a.msg + '</span><span class="alarm-time">' + a.time + '</span></li>';
  }).join('');
}

// ---------- 事件记录 ----------
function updateEvents() {
  var list = $('#eventLog');
  list.innerHTML = DataSim.events.slice(0, 20).map(function (e) {
    return '<li class="event-item"><span class="event-time">' + e.time + '</span>' + e.text + '</li>';
  }).join('');
}

// ---------- 主循环 ----------
function tick() {
  DataSim.update();
  updateAlarms();
  updateEvents();
}

// ---------- 启动 ----------
function init() {
  updateEvents();
  setInterval(tick, 1000);
}

document.addEventListener('DOMContentLoaded', init);
