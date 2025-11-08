function calculateRequiredTGPA(currentCGPA, currentCredits, targetCGPA, nextTermCredits) {
  const totalCredits = currentCredits + nextTermCredits;
  const numerator = (targetCGPA * totalCredits) - (currentCGPA * currentCredits);
  const requiredTGPA = numerator / nextTermCredits;
  return requiredTGPA;
}

function updatePredictorResult() {
  const currentCGPA = parseFloat(document.getElementById("currentCgpa").value);
  const currentCredits = parseFloat(document.getElementById("currentCredits").value);
  const targetCGPA = parseFloat(document.getElementById("targetCgpa").value);
  const nextTermCredits = parseFloat(document.getElementById("nextTermCredits").value);

  const resultElement = document.getElementById("predictorResult");

  if ([currentCGPA, currentCredits, targetCGPA, nextTermCredits].some(v => isNaN(v))) {
    resultElement.textContent = "Please fill in all fields with valid numbers.";
    resultElement.style.color = "#ef4444"; // red
    return;
  }

  const requiredTGPA = calculateRequiredTGPA(currentCGPA, currentCredits, targetCGPA, nextTermCredits);

  if (requiredTGPA > 10) {
    resultElement.textContent = `⚠️ To reach your target CGPA, you need a TGPA of ${requiredTGPA.toFixed(2)} which is above max (10). Target may not be achievable.`;
    resultElement.style.color = "#dc2626"; // strong red
  } else if (requiredTGPA < 0) {
    resultElement.textContent = "🎉 Your target CGPA is already below your current CGPA. No additional effort needed.";
    resultElement.style.color = "#16a34a"; // green
  } else {
    resultElement.textContent = `✅ You need a minimum TGPA of ${requiredTGPA.toFixed(2)} in the next term.`;
    resultElement.style.color = "#2563eb"; // blue
  }
}
