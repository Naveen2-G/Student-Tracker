const gradePoints = {
    "O": 10,
    "A+": 9,
    "A": 8,
    "B+": 7,
    "B": 6,
    "C": 5,
    "D": 4,
    "E": 0,
    "F": 0,
    "G": 0,
    "I": 0
};

let chart;
document.getElementById("addTermBtn").addEventListener("click", () => addTerm());

function addTerm(termData = null) {
    const termNumber = document.querySelectorAll(".term").length + 1;
    const termDiv = document.createElement("div");
    termDiv.className = "term";
    termDiv.dataset.termNumber = termNumber;

    termDiv.innerHTML = `
        <div class="term-header">
            <h3>Term ${termNumber}</h3>
            <div>
                <button class="save-btn" onclick="saveTerm(${termNumber})">Save Term</button>
                <button class="delete-btn" onclick="deleteTerm(${termNumber})">Delete Term</button>
            </div>
        </div>
        <table>
            <thead>
                <tr>
                    <th>Subject</th>
                    <th>Credits</th>
                    <th>Grade</th>
                    <th>Points</th>
                    <th>Action</th>
                </tr>
            </thead>
            <tbody></tbody>
        </table>
        <button class="add-btn" onclick="addSubjectRow(${termNumber})">Add Subject</button>
        <p class="tgpa">TGPA: -</p>
    `;

    document.getElementById("termsContainer").appendChild(termDiv);

    if (termData) {
        termData.subjects.forEach(sub => addSubjectRow(termNumber, sub));
        termDiv.querySelector(".tgpa").innerText = `TGPA: ${termData.tgpa}`;
    }
}

function addSubjectRow(termNumber, subjectData = null) {
    const termDiv = document.querySelector(`.term[data-term-number='${termNumber}']`);
    const tbody = termDiv.querySelector("tbody");
    const row = document.createElement("tr");

    const gradesOptions = Object.keys(gradePoints).map(grade => 
        `<option value="${grade}" ${subjectData && subjectData.grade === grade ? 'selected' : ''}>${grade}</option>`
    ).join("");

    const initialGrade = subjectData ? subjectData.grade : "O";
    const initialPoints = gradePoints[initialGrade] || 0;

    row.innerHTML = `
        <td><input type="text" value="${subjectData ? subjectData.name : ''}"></td>
        <td><input type="number" min="1" value="${subjectData ? subjectData.credits : ''}"></td>
        <td>
            <select class="grade-select">${gradesOptions}</select>
        </td>
        <td class="points">${initialPoints}</td>
        <td><button class="delete-btn" onclick="this.closest('tr').remove();">Delete</button></td>
    `;

    tbody.appendChild(row);

    const gradeSelect = row.querySelector(".grade-select");
    gradeSelect.addEventListener("change", function() {
        row.querySelector(".points").textContent = gradePoints[this.value] || 0;
    });
}

function saveTerm(termNumber) {
    const termDiv = document.querySelector(`.term[data-term-number='${termNumber}']`);
    const rows = termDiv.querySelectorAll("tbody tr");
    const subjects = [];
    let totalCredits = 0, totalPoints = 0;

    rows.forEach(row => {
        const name = row.cells[0].querySelector("input").value;
        const credits = parseFloat(row.cells[1].querySelector("input").value);
        const grade = row.cells[2].querySelector("select").value;
        const points = gradePoints[grade] * credits;

        if (!isNaN(credits) && grade) {
            totalCredits += credits;
            totalPoints += points;
            subjects.push({ name, credits, grade });
        }
    });

    const tgpa = totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : "-";
    termDiv.querySelector(".tgpa").innerText = `TGPA: ${tgpa}`;

    let allTerms = JSON.parse(localStorage.getItem("terms") || "[]");
    allTerms = allTerms.filter(t => t.termNumber !== termNumber);
    allTerms.push({ termNumber, subjects, tgpa });
    localStorage.setItem("terms", JSON.stringify(allTerms));

    updateCGPA();
    renderChart();
}

function deleteTerm(termNumber) {
    document.querySelector(`.term[data-term-number='${termNumber}']`).remove();
    let allTerms = JSON.parse(localStorage.getItem("terms") || "[]");
    allTerms = allTerms.filter(t => t.termNumber !== termNumber);
    localStorage.setItem("terms", JSON.stringify(allTerms));
    updateCGPA();
    renderChart();
}

function updateCGPA() {
    const allTerms = JSON.parse(localStorage.getItem("terms") || "[]");
    let totalCredits = 0, totalPoints = 0;

    allTerms.forEach(term => {
        term.subjects.forEach(sub => {
            totalCredits += sub.credits;
            totalPoints += gradePoints[sub.grade] * sub.credits;
        });
    });

    const cgpa = totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : "-";
    document.getElementById("finalCgpa").innerText = `Final CGPA: ${cgpa}`;
}

function renderChart() {
    const ctx = document.getElementById("tgpaChart").getContext("2d");
    const allTerms = JSON.parse(localStorage.getItem("terms") || "[]").sort((a,b) => a.termNumber - b.termNumber);
    const labels = allTerms.map(t => `Term ${t.termNumber}`);
    const data = allTerms.map(t => parseFloat(t.tgpa));

    if (chart) chart.destroy();

    chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'TGPA',
                data: data,
                borderColor: 'blue',
                backgroundColor: 'lightblue',
                fill: true
            }]
        },
        options: { responsive: true }
    });
}

function loadTerms() {
    const allTerms = JSON.parse(localStorage.getItem("terms") || "[]").sort((a,b) => a.termNumber - b.termNumber);
    allTerms.forEach(term => addTerm(term));
    updateCGPA();
    renderChart();
}

window.onload = loadTerms;

