'use strict';
const learningGoals = {
  sd: 'Kenali bagian sel dan temukan apa yang membedakan sel daun dari sel hewan.',
  smp: 'Bandingkan bagian kedua sel dan hubungkan setiap organel dengan tugasnya.',
  sma: 'Telusuri hubungan antara struktur sel, fotosintesis, respirasi, dan keseimbangan air.',
  kuliah: 'Bandingkan kompartemen sel, transpor membran, dan aliran energi pada dua sel eukariotik.'
};
const requestedLevel = new URLSearchParams(location.search).get('jenjang');
const entryLevel = Object.hasOwn(learningGoals, requestedLevel) ? requestedLevel : 'sd';
const levelPicker = document.querySelector('.level-picker');
if (levelPicker) {
  const updateGoal = () => {
    const value = levelPicker.querySelector('input:checked').value;
    document.getElementById('objective').textContent = learningGoals[value];
  };
  levelPicker.querySelector('input[value="' + entryLevel + '"]').checked = true;
  levelPicker.addEventListener('change', updateGoal);
  window.addEventListener('pageshow', updateGoal);
  updateGoal();
}
