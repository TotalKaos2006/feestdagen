document.addEventListener("DOMContentLoaded", () => {
    document
        .getElementById("opslaanBtn")
        .addEventListener("click", opslaan);

    laadUren();
    laadFeestdagen();
});


function laadUren() {
    const urenLijst = JSON.parse(localStorage.getItem("uren")) || [];

    const tbody = document.getElementById("tabelBody");

    tbody.innerHTML = "";

    urenLijst.forEach(item => {
        tbody.innerHTML += `
            <tr>
                <td>${item.naam}</td>
                <td>${item.datum}</td>
                <td>${item.uren}</td>
            </tr>
        `;
    });
}

function opslaan() {
    const naam = document.getElementById("naam").value;
    const datum = document.getElementById("datum").value;
    const uren = document.getElementById("uren").value;

    if (!naam || !datum || !uren) {
        alert("Vul alle velden in.");
        return;
    }

    const urenLijst = JSON.parse(localStorage.getItem("uren")) || [];

    urenLijst.push({
        naam: naam,
        datum: datum,
        uren: uren
    });

    localStorage.setItem("uren", JSON.stringify(urenLijst));

    document.getElementById("naam").value = "";
    document.getElementById("datum").value = "";
    document.getElementById("uren").value = "";

    laadUren();
}


async function laadFeestdagen() {
    try {
        const jaar = new Date().getFullYear();

        const response = await fetch(
            `https://date.nager.at/api/v3/PublicHolidays/${jaar}/NL`
        );

        const feestdagen = await response.json();

        const vandaag = new Date();
        vandaag.setHours(0, 0, 0, 0);

        const toekomstigeFeestdagen = feestdagen.filter(
            feestdag => new Date(feestdag.date) >= vandaag
        );

        const container = document.getElementById("feestdagen");

        if (toekomstigeFeestdagen.length === 0) {
            container.innerHTML = "<p>Geen feestdagen gevonden.</p>";
            return;
        }

        const eerstvolgendeDatum = toekomstigeFeestdagen[0].date;

        const eerstvolgendeFeestdagen = toekomstigeFeestdagen.filter(
            feestdag => feestdag.date === eerstvolgendeDatum
        );

        let html = `
            <h3>Eerstvolgende feestdag(en)</h3>
            <table>
                <thead>
                    <tr>
                        <th>Feestdag</th>
                        <th>Datum</th>
                    </tr>
                </thead>
                <tbody>
        `;

        eerstvolgendeFeestdagen.forEach(feestdag => {
            const datum = new Date(feestdag.date);

            html += `
                <tr>
                    <td>${feestdag.localName}</td>
                    <td>${datum.toLocaleDateString("nl-NL")}</td>
                </tr>
            `;
        });

        html += `
                </tbody>
            </table>
        `;

        container.innerHTML = html;
    } catch (error) {
        console.error(error);

        document.getElementById("feestdagen").innerHTML =
            "<p>Fout bij ophalen van feestdagen.</p>";
    }
}