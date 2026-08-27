const orders = [
    {
        id: "SO001",
        customer: "ABC Ltd",
        orderAmount: 80000,
        creditLimit: 100000,
        outstanding: 30000,
        status: "Blocked"
    },
    {
        id: "SO002",
        customer: "XYZ Pvt Ltd",
        orderAmount: 20000,
        creditLimit: 100000,
        outstanding: 30000,
        status: "Blocked"
    },
    {
        id: "SO003",
        customer: "Tech Solutions",
        orderAmount: 50000,
        creditLimit: 120000,
        outstanding: 20000,
        status: "Blocked"
    },
    {
        id: "SO004",
        customer: "Global Traders",
        orderAmount: 90000,
        creditLimit: 100000,
        outstanding: 50000,
        status: "Blocked"
    },
    {
        id: "SO005",
        customer: "Prime Industries",
        orderAmount: 30000,
        creditLimit: 150000,
        outstanding: 40000,
        status: "Released"
    }
];


/* =========================
RISK CALCULATION
========================= */

function calculateRisk(order) {

    const exposure =
        order.orderAmount +
        order.outstanding;

    if (exposure > order.creditLimit) {
        return "High";
    }

    return "Low";
}


/* =========================
STATUS CLASS
========================= */

function getStatusClass(status) {

    if (status === "Released") {
        return "status-released";
    }

    if (status === "On Hold") {
        return "status-hold";
    }

    if (status === "Escalated") {
        return "status-escalated";
    }

    return "status-blocked";
}


/* =========================
RENDER ORDERS
========================= */

function renderOrders() {

    const table =
        document.getElementById("ordersTable");

    const searchValue =
        document
            .getElementById("searchInput")
            .value
            .toLowerCase();

    const selectedRisk =
        document
            .getElementById("riskFilter")
            .value;


    const filteredOrders =
        orders.filter(function (order) {

            const risk =
                calculateRisk(order);

            const searchMatch =
                order.id
                    .toLowerCase()
                    .includes(searchValue) ||

                order.customer
                    .toLowerCase()
                    .includes(searchValue);

            const riskMatch =
                selectedRisk === "All" ||
                risk === selectedRisk;

            return searchMatch && riskMatch;
        });


    table.innerHTML = "";


    /* EMPTY STATE */

    if (filteredOrders.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="7">

                    <div class="empty-state">

                        <div class="empty-state-icon">
                            🔍
                        </div>

                        <h3>No Orders Found</h3>

                        <p>
                            Try changing your search
                            or filter criteria.
                        </p>

                    </div>

                </td>
            </tr>
        `;

        return;
    }


    filteredOrders.forEach(function (order) {

        const risk =
            calculateRisk(order);

        const riskClass =
            risk === "High"
                ? "risk-high"
                : "risk-low";

        const statusClass =
            getStatusClass(order.status);


        table.innerHTML += `

            <tr>

                <td>
                    <strong>
                        ${order.id}
                    </strong>
                </td>


                <td>
                    ${order.customer}
                </td>


                <td>
                    ₹${order.orderAmount.toLocaleString()}
                </td>


                <td>
                    ₹${order.outstanding.toLocaleString()}
                </td>


                <td>

                    <span class="badge ${riskClass}">

                        ${risk} Risk

                    </span>

                </td>


                <td>

                    <span class="badge ${statusClass}">

                        ${order.status}

                    </span>

                </td>


                <td>

                    <button
                        class="view-btn"
                        onclick="viewOrder('${order.id}')"
                    >
                        Review
                    </button>

                </td>

            </tr>

        `;
    });
}


/* =========================
VIEW ORDER
========================= */

function viewOrder(id) {

    const order =
        orders.find(function (order) {
            return order.id === id;
        });


    const totalExposure =
        order.orderAmount +
        order.outstanding;


    const risk =
        calculateRisk(order);


    let recommendation = "";
    let reason = "";


    if (totalExposure > order.creditLimit) {

        recommendation =
            "HOLD / ESCALATE";

        reason =
            "Credit exposure exceeds the customer's approved credit limit. Manager approval is required before release.";

    } else if (
        totalExposure ===
        order.creditLimit
    ) {

        recommendation =
            "REVIEW REQUIRED";

        reason =
            "Credit exposure has reached exactly 100% of the credit limit. Additional review is recommended.";

    } else {

        recommendation =
            "RELEASE";

        reason =
            "Credit exposure is within the approved credit limit. The order is eligible for release.";
    }


    document
        .getElementById("orderDetails")
        .innerHTML = `

        <div class="detail-grid">

            <div class="detail-box">

                <span>SALES ORDER</span>

                <strong>
                    ${order.id}
                </strong>

            </div>


            <div class="detail-box">

                <span>CUSTOMER</span>

                <strong>
                    ${order.customer}
                </strong>

            </div>


            <div class="detail-box">

                <span>ORDER VALUE</span>

                <strong>
                    ₹${order.orderAmount.toLocaleString()}
                </strong>

            </div>


            <div class="detail-box">

                <span>OUTSTANDING</span>

                <strong>
                    ₹${order.outstanding.toLocaleString()}
                </strong>

            </div>


            <div class="detail-box">

                <span>CREDIT LIMIT</span>

                <strong>
                    ₹${order.creditLimit.toLocaleString()}
                </strong>

            </div>


            <div class="detail-box">

                <span>TOTAL EXPOSURE</span>

                <strong>
                    ₹${totalExposure.toLocaleString()}
                </strong>

            </div>

        </div>


        <div class="recommendation">

            <h3>
                ✦ Smart Recommendation
            </h3>

            <h2>
                ${recommendation}
            </h2>

            <p>
                ${reason}
            </p>

        </div>


        <div class="action-buttons">

            <button
                class="release"
                onclick="releaseOrder('${order.id}')"
            >
                Release
            </button>


            <button
                class="hold"
                onclick="holdOrder('${order.id}')"
            >
                Hold
            </button>


            <button
                class="escalate"
                onclick="escalateOrder('${order.id}')"
            >
                Escalate
            </button>

        </div>
    `;


    document
        .getElementById("modal")
        .style.display =
        "block";
}


/* =========================
RELEASE VALIDATION
========================= */

function releaseOrder(id) {

    const order =
        orders.find(function (order) {
            return order.id === id;
        });


    const totalExposure =
        order.orderAmount +
        order.outstanding;


    /* CASE 1: EXCEEDS LIMIT */

    if (
        totalExposure >
        order.creditLimit
    ) {

        showToast(
            "error",
            "Release Blocked",
            "Credit exposure exceeds the approved credit limit."
        );

        return;
    }


    /* CASE 2: EXACT LIMIT */

    if (
        totalExposure ===
        order.creditLimit
    ) {

        showToast(
            "warning",
            "Manager Review Required",
            "This order has reached 100% of the credit limit."
        );

        return;
    }


    /* CASE 3: SAFE RELEASE */

    order.status =
        "Released";


    closeModal();


    refreshApp();


    showToast(
        "success",
        "Order Released",
        `${id} has been successfully released.`
    );
}


/* =========================
HOLD ORDER
========================= */

function holdOrder(id) {

    const order =
        orders.find(function (order) {
            return order.id === id;
        });


    order.status =
        "On Hold";


    closeModal();


    refreshApp();


    showToast(
        "warning",
        "Order On Hold",
        `${id} has been placed on hold.`
    );
}


/* =========================
ESCALATE
========================= */

function escalateOrder(id) {

    const order =
        orders.find(function (order) {
            return order.id === id;
        });


    order.status =
        "Escalated";


    closeModal();


    refreshApp();


    showToast(
        "warning",
        "Order Escalated",
        `${id} has been sent for manager approval.`
    );
}


/* =========================
CLOSE MODAL
========================= */

function closeModal() {

    document
        .getElementById("modal")
        .style.display =
        "none";
}


/* =========================
DASHBOARD
========================= */

function updateDashboard() {

    const highRiskOrders =
        orders.filter(function (order) {

            return (
                calculateRisk(order) ===
                "High"
            );

        }).length;


    const releasedOrders =
        orders.filter(function (order) {

            return (
                order.status ===
                "Released"
            );

        }).length;


    const pendingOrders =
        orders.filter(function (order) {

            return (
                order.status ===
                "Blocked"
            );

        }).length;


    document
        .getElementById("totalOrders")
        .innerText =
        orders.length;


    document
        .getElementById("highRisk")
        .innerText =
        highRiskOrders;


    document
        .getElementById("releasedOrders")
        .innerText =
        releasedOrders;


    document
        .getElementById("pendingOrders")
        .innerText =
        pendingOrders;


    updateInsight(
        highRiskOrders
    );
}


/* =========================
SMART INSIGHT
========================= */

function updateInsight(highRiskOrders) {

    let insight = "";


    if (highRiskOrders > 0) {

        insight =
            `${highRiskOrders} high-risk orders exceed approved credit limits and require review before release.`;

    } else {

        insight =
            "All active orders are within approved credit limits.";
    }


    document
        .getElementById("insightText")
        .innerText =
        insight;
}


/* =========================
TOAST
========================= */

function showToast(type, title, message) {

    const toast =
        document.getElementById("toast");

    const toastIcon =
        document.getElementById("toastIcon");

    const toastTitle =
        document.getElementById("toastTitle");

    const toastMessage =
        document.getElementById("toastMessage");


    toast.className =
        "toast " + type;


    if (type === "success") {

        toastIcon.innerText = "✓";

    } else if (type === "error") {

        toastIcon.innerText = "!";

    } else {

        toastIcon.innerText = "⚠";
    }


    toastTitle.innerText =
        title;

    toastMessage.innerText =
        message;


    toast.classList.add(
        "show"
    );


    setTimeout(function () {

        toast.classList.remove(
            "show"
        );

    }, 3500);
}


/* =========================
REFRESH APP
========================= */

function refreshApp() {

    renderOrders();

    updateDashboard();
}


/* =========================
EVENT LISTENERS
========================= */

document
    .getElementById("searchInput")
    .addEventListener(
        "input",
        renderOrders
    );


document
    .getElementById("riskFilter")
    .addEventListener(
        "change",
        renderOrders
    );


/* CLOSE MODAL WHEN CLICKING OUTSIDE */

window.onclick =
    function (event) {

        const modal =
            document.getElementById("modal");

        if (event.target === modal) {

            closeModal();
        }
    };


/* =========================
INITIAL LOAD
========================= */

refreshApp();