const STORAGE_KEY = 'smart_attendance_profile_v1';

// 1. VALIDATION LOGIC (mirrors validation.py)
function validateInputs(attended, conducted, target) {
  if (isNaN(attended) || isNaN(conducted) || isNaN(target)) {
    return "Please enter valid numeric values for attendance and target.";
  }
  if (conducted <= 0) {
    return "Classes conducted must be greater than zero.";
  }
  if (attended < 0) {
    return "Classes attended cannot be negative.";
  }
  if (attended > conducted) {
    return "Classes attended cannot exceed classes conducted.";
  }
  if (target <= 0 || target > 100) {
    return "Target percentage must be between 1% and 100%.";
  }
  return null;
}

// 2. CORE CALCULATIONS (mirrors calculations.py)
function calculateBufferOrRecovery(attended, conducted, target) {
  const currentPct = (attended / conducted) * 100;

  if (currentPct >= target) {
    let skippable = 0;
    while (((attended / (conducted + skippable + 1)) * 100) >= target) {
      skippable++;
    }
    return {
      isSafe: true,
      percentage: currentPct,
      count: skippable
    };
  } else {
    let needed = 0;
    while ((((attended + needed) / (conducted + needed)) * 100) < target) {
      needed++;
      if (needed > 5000) break;
    }
    return {
      isSafe: false,
      percentage: currentPct,
      count: needed
    };
  }
}

// 3. HOLIDAY & TIMETABLE PLANNER (mirrors timetable.py)
function calculateHolidayImpact(fromStr, toStr, timetable) {
  if (!fromStr || !toStr) return null;

  const start = new Date(fromStr + 'T00:00:00');
  const end = new Date(toStr + 'T00:00:00');

  if (end < start) {
    return { error: "Holiday 'To Date' cannot be earlier than 'From Date'." };
  }

  const dayMap = [0, timetable.mon, timetable.tue, timetable.wed, timetable.thu, timetable.fri, timetable.sat];

  let missedPeriods = 0;
  let cursor = new Date(start);

  while (cursor <= end) {
    missedPeriods += dayMap[cursor.getDay()];
    cursor.setDate(cursor.getDate() + 1);
  }

  return { missedPeriods };
}

// Quick +1 Attended / +1 Missed Check-In
function quickCheckIn(attDelta, condDelta) {
  const attInput = document.getElementById('attended');
  const condInput = document.getElementById('conducted');

  attInput.value = (parseInt(attInput.value, 10) || 0) + attDelta;
  condInput.value = (parseInt(condInput.value, 10) || 0) + condDelta;

  analyzeAndSave();
}

// Main Controller: Analyze, Reveal Results, and Save to LocalStorage
function analyzeAndSave() {
  const attended = parseInt(document.getElementById('attended').value, 10);
  const conducted = parseInt(document.getElementById('conducted').value, 10);
  const target = parseFloat(document.getElementById('target').value);

  const errorBanner = document.getElementById('errorBanner');
  const validationError = validateInputs(attended, conducted, target);

  if (validationError) {
    errorBanner.textContent = "⚠️ " + validationError;
    errorBanner.style.display = "block";
    return;
  }
  errorBanner.style.display = "none";

  // Switch right panel from Placeholder to Results
  document.getElementById('placeholderCard').classList.add('hidden');
  document.getElementById('resultsContainer').classList.remove('hidden');

  // Overall Calculation
  const overall = calculateBufferOrRecovery(attended, conducted, target);
  const standingCard = document.getElementById('standingCard');
  const statusBadge = document.getElementById('statusBadge');
  const overallPercent = document.getElementById('overallPercent');
  const progressBar = document.getElementById('progressBar');
  const standingMessage = document.getElementById('standingMessage');

  overallPercent.textContent = overall.percentage.toFixed(2) + "%";
  progressBar.style.width = Math.min(overall.percentage, 100) + "%";

  if (overall.isSafe) {
    standingCard.classList.add('safe-mode');
    statusBadge.className = "status-pill status-safe";
    statusBadge.textContent = "✅ Safe Standing";
    progressBar.style.background = "var(--safe)";
    standingMessage.innerHTML = `Safe buffer: You can skip <strong>${overall.count} class(es)</strong> and stay above ${target.toFixed(1)}%.`;
  } else {
    standingCard.classList.remove('safe-mode');
    statusBadge.className = "status-pill status-danger";
    statusBadge.textContent = "⚠️ Detention Risk";
    progressBar.style.background = "var(--danger)";
    standingMessage.innerHTML = `Recovery: Attend <strong>${overall.count} classes</strong> in a row to reach ${target.toFixed(1)}%.`;
  }

  // Holiday Impact Calculation
  const timetable = {
    mon: parseInt(document.getElementById('mon').value, 10) || 0,
    tue: parseInt(document.getElementById('tue').value, 10) || 0,
    wed: parseInt(document.getElementById('wed').value, 10) || 0,
    thu: parseInt(document.getElementById('thu').value, 10) || 0,
    fri: parseInt(document.getElementById('fri').value, 10) || 0,
    sat: parseInt(document.getElementById('sat').value, 10) || 0
  };

  const holidayFrom = document.getElementById('holidayFrom').value;
  const holidayTo = document.getElementById('holidayTo').value;
  const holidayResultBox = document.getElementById('holidayResult');
  const holidayData = calculateHolidayImpact(holidayFrom, holidayTo, timetable);

  if (holidayData) {
    holidayResultBox.style.display = "block";
    if (holidayData.error) {
      holidayResultBox.innerHTML = `⚠️ ${holidayData.error}`;
    } else {
      const postHolidayConducted = conducted + holidayData.missedPeriods;
      const postHolidayPct = (attended / postHolidayConducted) * 100;
      holidayResultBox.innerHTML = `✈️ <strong>Holiday Impact:</strong> Missing <strong>${holidayData.missedPeriods} period(s)</strong> will drop your attendance to <strong>${postHolidayPct.toFixed(2)}%</strong> (${attended}/${postHolidayConducted}).`;
    }
  } else {
    holidayResultBox.style.display = "none";
  }

  // Subject-Wise Danger Radar
  const names = document.querySelectorAll('.sub-name');
  const atts = document.querySelectorAll('.sub-att');
  const conds = document.querySelectorAll('.sub-cond');
  const radarList = document.getElementById('radarList');
  radarList.innerHTML = "";

  const subjectsData = [];

  for (let i = 0; i < names.length; i++) {
    const name = names[i].value.trim();
    const sAtt = parseInt(atts[i].value, 10);
    const sCond = parseInt(conds[i].value, 10);

    subjectsData.push({
      name: names[i].value,
      att: atts[i].value,
      cond: conds[i].value
    });

    if (!name || isNaN(sAtt) || isNaN(sCond) || sCond <= 0 || sAtt > sCond || sAtt < 0) {
      continue;
    }

    const subStats = calculateBufferOrRecovery(sAtt, sCond, target);
    const item = document.createElement('div');
    item.className = `radar-item ${subStats.isSafe ? '' : 'danger'}`;

    const msg = subStats.isSafe
      ? `Safe buffer: Can skip ${subStats.count} class(es)`
      : `⚠️ Danger: Must attend next ${subStats.count} class(es)`;

    item.innerHTML = `
      <div class="radar-top">
        <span class="radar-name">${name}</span>
        <span class="radar-stats">${subStats.percentage.toFixed(2)}% (${sAtt}/${sCond})</span>
      </div>
      <div class="radar-msg">${msg}</div>
    `;
    radarList.appendChild(item);
  }

  // Save to LocalStorage
  const profile = {
    attended,
    conducted,
    target,
    timetable,
    holidayFrom,
    holidayTo,
    subjects: subjectsData
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
}

// Load Saved Profile on Startup (keeps Placeholder visible until user clicks Analyze)
function loadProfile() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      const data = JSON.parse(saved);
      document.getElementById('attended').value = data.attended;
      document.getElementById('conducted').value = data.conducted;
      document.getElementById('target').value = data.target;

      if (data.timetable) {
        document.getElementById('mon').value = data.timetable.mon;
        document.getElementById('tue').value = data.timetable.tue;
        document.getElementById('wed').value = data.timetable.wed;
        document.getElementById('thu').value = data.timetable.thu;
        document.getElementById('fri').value = data.timetable.fri;
        document.getElementById('sat').value = data.timetable.sat;
      }

      if (data.holidayFrom) document.getElementById('holidayFrom').value = data.holidayFrom;
      if (data.holidayTo) document.getElementById('holidayTo').value = data.holidayTo;

      if (Array.isArray(data.subjects)) {
        const names = document.querySelectorAll('.sub-name');
        const atts = document.querySelectorAll('.sub-att');
        const conds = document.querySelectorAll('.sub-cond');
        data.subjects.forEach((sub, idx) => {
          if (names[idx]) {
            names[idx].value = sub.name;
            atts[idx].value = sub.att;
            conds[idx].value = sub.cond;
          }
        });
      }
    } catch (e) {
      console.error("Failed to load saved profile", e);
    }
  }
}

window.addEventListener('DOMContentLoaded', loadProfile);
