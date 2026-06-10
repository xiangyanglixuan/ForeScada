// ==========================================
// 传送带分拣系统 - SVG 流程图
// 思路: 定义路线 → 自动等分段 → 生成带标签的 path
// ==========================================

var svg = document.getElementById('svg');

// ============================================================
// 核心: 将折线自动等分为带标签的 SVG path 段
// ============================================================

// 计算两点距离
function dist(x1, y1, x2, y2) {
  var dx = x2 - x1, dy = y2 - y1;
  return Math.sqrt(dx * dx + dy * dy);
}

// 在折线上按距离取样, 返回点 {x, y} 和该点的切线方向
function sampleAtDistance(points, targetDist) {
  var walked = 0;
  for (var i = 0; i < points.length - 1; i++) {
    var p1 = points[i], p2 = points[i + 1];
    var segLen = dist(p1.x, p1.y, p2.x, p2.y);
    if (walked + segLen >= targetDist) {
      var t = (targetDist - walked) / segLen;
      return {
        x: p1.x + (p2.x - p1.x) * t,
        y: p1.y + (p2.y - p1.y) * t,
        angle: Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180 / Math.PI
      };
    }
    walked += segLen;
  }
  // 超出范围, 返回终点
  var last = points[points.length - 1];
  return { x: last.x, y: last.y, angle: 0 };
}

// 将折线按标签数量自动等分, 段与段之间留 gap 像素的间距
// points: [{x, y}, ...]  路线顶点
// labels: ["段1", "段2", ...]  标签名
// gap: 段间间距(px), 默认 4
function autoSplitLine(points, labels, gap) {
  if (gap === undefined) gap = 8;
  // 计算总长
  var totalLen = 0;
  for (var i = 0; i < points.length - 1; i++) {
    totalLen += dist(points[i].x, points[i].y, points[i + 1].x, points[i + 1].y);
  }
  // 扣除段间间隙, 剩余长度均分给每段
  var gapTotal = gap * (labels.length - 1);
  var effectiveLen = (totalLen - gapTotal) / labels.length;

  var segments = [];
  for (var j = 0; j < labels.length; j++) {
    var startDist = effectiveLen * j + gap * j;
    var endDist   = effectiveLen * (j + 1) + gap * j;
    var start = sampleAtDistance(points, startDist);
    var end   = sampleAtDistance(points, endDist);
    var d = 'M' + start.x.toFixed(0) + ' ' + start.y.toFixed(0)
          + ' L' + end.x.toFixed(0) + ' ' + end.y.toFixed(0);
    segments.push({
      d: d,
      label: labels[j],
      midX: (start.x + end.x) / 2,
      midY: (start.y + end.y) / 2,
      angle: start.angle
    });
  }
  return segments;
}

// ============================================================
// 渲染: 将分段数据绘制到 SVG
// ============================================================

// labelDx, labelDy: 标签相对段中点的偏移, 默认在线条上方
function renderSegments(segments, className, textClassName, rotateText, labelDx, labelDy) {
  if (labelDx === undefined) labelDx = 2;
  if (labelDy === undefined) labelDy = 2;
  segments.forEach(function (seg) {
    var pathEl = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    pathEl.setAttribute('d', seg.d);
    pathEl.setAttribute('class', className);
    pathEl.setAttribute('id', seg.label);
    pathEl.setAttribute('name', seg.label);
    svg.appendChild(pathEl);

    var lx = seg.midX + labelDx;
    var ly = seg.midY + labelDy;

    var textEl = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    textEl.setAttribute('class', textClassName);
    textEl.textContent = seg.label;
    textEl.setAttribute('x', lx);
    textEl.setAttribute('y', ly);

    if (rotateText) {
      textEl.setAttribute('transform',
        'rotate(-90 ' + lx + ' ' + ly + ')');
      textEl.setAttribute('text-anchor', 'middle');
      textEl.setAttribute('dominant-baseline', 'middle');
    }
    svg.appendChild(textEl);
  });
}

// 简化版: 直接给的 path 数组 + 标签 (用于弧线等非直线)
function createPathWithLabel(pathData, labels, className, textClassName, rotateText) {
  pathData.forEach(function (path, index) {
    var pathEl = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    pathEl.setAttribute('d', path);
    pathEl.setAttribute('class', className);
    pathEl.setAttribute('name', labels[index]);
    svg.appendChild(pathEl);

    var textEl = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    textEl.setAttribute('class', textClassName);
    textEl.textContent = labels[index];

    var pathLength = pathEl.getTotalLength();
    var midPoint = pathEl.getPointAtLength(pathLength / 2);
    textEl.setAttribute('x', midPoint.x + 2);
    textEl.setAttribute('y', midPoint.y + 2);

    if (rotateText) {
      textEl.setAttribute('transform',
        'rotate(-90 ' + (midPoint.x + 2) + ' ' + (midPoint.y + 2) + ')');
      textEl.setAttribute('text-anchor', 'middle');
      textEl.setAttribute('dominant-baseline', 'middle');
    }
    svg.appendChild(textEl);
  });
}

// ============================================================
// 数据定义
// ============================================================

// -------- 主输送线: 用点数组定义路线 --------

renderSegments(autoSplitLine(
  [{x:120,y:220},{x:1280,y:220}],
  ['DDk01','DDK02','DDK03','DDK04','DDK05','DDK05-1','DDK05-2','DDK06','DDK07','DDK07-1','DDK07-2',
    'DDK08','DDK09','DDK09-1','DDK09-2','DDK10','DDK11','DDK11-1','DDK12','DDK13','DDK14','DDK14','DDK14-1','DDK14-2','DDK15',
  'DDK16','DDK17','DDK18','DDK19','DDK20','DDK21','DDK22']
),'line','aconveyorline-label',false,-10,2);

renderSegments(autoSplitLine(
  [{x:1306,y:182},{x:1306,y:30}],
  ['DDK24','DDK25','DDK26','DDK27','DDK28','DDK30','DDK30-1','DDK30-2']
),'line','aconveyorline-label',false,-8,0);

renderSegments(autoSplitLine(
  [{x:1294,y:100},{x:1164,y:100}],
  ['DDK29','DDK30','DDK31','DDK32']
),'line','aconveyorline-label',false,-8,2);

renderSegments(autoSplitLine(
  [{x:1294,y:30},{x:650,y:30}],
  ['DDK35','DDK36','DDK37','DDK38','DDK39','DDK40','DDK41','DDK42','DDK43','DDK44','DDK45','DDK46','DDK47']
),'line','aconveyorline-label',false,-8,2);

renderSegments(autoSplitLine(
  [{x:1020,y:42},{x:1020,y:180}],
  ['DDK48','DDK49','DDK50','DDK51','DDK52','DDK53']
),'line','aconveyorline-label',false,-8,2);

renderSegments(autoSplitLine(
  [{x:650,y:42},{x:650,y:180}],
  ['DDK54','DDK55','DDK56','DDK57','DDK58','DDK59']
),'line','aconveyorline-label',false,-8,2);

// // -------- 弯道 + 水平汇流段 (含圆弧, 用原始方式) --------

var transitions = [
  // 弯道段
  { paths: [
    "M1288 220 A20 20 0 0 0 1298 212",
    "M1302 204 A20 20 0 0 0 1306 188",
   
  ], labels: ['DDK23-1','DDK23-2'], cls: 'line', rotate: true },
];transitions.forEach(function (t) {
  createPathWithLabel(t.paths, t.labels, t.cls, 'aconveyorline-label', t.rotate);
});








