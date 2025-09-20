document.addEventListener("DOMContentLoaded", function() {

    const searchButton = document.getElementById("analyze-btn");
    const usernameInput = document.getElementById("enter-username");
    const statsContainer = document.querySelector(".stats-container");
    const easyProgress = document.querySelector(".easy-progress");
    const mediumProgress = document.querySelector(".medium-progress");
    const difficultProgress = document.querySelector(".difficult-progress");
    const easyLabel = document.getElementById("easy-label");
    const mediumLabel = document.getElementById("medium-label");
    const difficultLabel = document.getElementById("difficult-label");
    const cardStatsContainer = document.querySelector(".stats-cards");

    function validateUsername(username) {        // Simple regex for username validation (alphanumeric, 3-20 chars)
        if (username.trim() === "") {
            alert("Please enter a username.");
            return false;
        }
        const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
        const isValid = usernameRegex.test(username);
        if (!isValid) {
            alert("Invalid username!");
        }
        return isValid;
    }

    
   async function fetchUserData(username) {
        
        try{
            
            searchButton.textContent = "Searching...";
            searchButton.disabled = true;
            // console.log("Fetching data for user:", username);

            const proxyUrl = `https://cors-anywhere.herokuapp.com/`; // Use a CORS proxy if needed
            const apiUrl = `https://leetcode.com/graphql/`;

            const myHeaders = new Headers();
            myHeaders.append("content-type", "application/json");

            const graphql = JSON.stringify({
                query: "\n    query userSessionProgress($username: String!) {\n  allQuestionsCount {\n    difficulty\n    count\n  }\n  matchedUser(username: $username) {\n    submitStats {\n      acSubmissionNum {\n        difficulty\n        count\n        submissions\n      }\n      totalSubmissionNum {\n        difficulty\n        count\n        submissions\n      }\n    }\n  }\n}\n    ",
                variables: { "username": `${username}` }
            })
            const requestOptions = {
                method: "POST",
                headers: myHeaders,
                body: graphql,
                redirect: "follow"
            };

            const response = await fetch(proxyUrl+apiUrl, requestOptions);

            if (!response.ok) {
                throw new Error("Network response was not ok");
            }
            const parsedData = await response.json();
            console.log("Logging data:",parsedData);

            displayUserData(parsedData);

        }
        catch(error){
            statsContainer.innerHTML = `<p>${error.message}</p>`;
        }
        finally{
            searchButton.textContent = "Analyze";
            searchButton.disabled = false;
        }
   }

    function updateProgressBar(solved, total, label, circle) {
    const progressDegree = (solved / total) * 100;
    circle.style.setProperty('--progress-degree', `${progressDegree}%`);
    label.textContent = `${solved}/${total}`;
}

function displayUserData(parsedData) {
    // Extract data correctly from parsedData.data
    const allQuestions = parsedData.data.allQuestionsCount;
    const submissions = parsedData.data.matchedUser.submitStats.acSubmissionNum;

    // Easy, Medium, Hard by index (LeetCode always returns [Easy, Medium, Hard])
    const totalEasyQues = allQuestions[0].count;
    const totalMediumQues = allQuestions[1].count;
    const totalDifficultQues = allQuestions[2].count;

    const solvedTotalEasyQues = submissions[0].count;
    const solvedTotalMediumQues = submissions[1].count;
    const solvedTotalDifficultQues = submissions[2].count;

    // Update progress bars
    updateProgressBar(solvedTotalEasyQues, totalEasyQues, easyLabel, easyProgress);
    updateProgressBar(solvedTotalMediumQues, totalMediumQues, mediumLabel, mediumProgress);
    updateProgressBar(solvedTotalDifficultQues, totalDifficultQues, difficultLabel, difficultProgress);

    const cardData = [
    {label: "Overall Submissions", value: parsedData.data.matchedUser.submitStats.totalSubmissionNum[0].submissions},
    {label: "Easy Submissions", value: parsedData.data.matchedUser.submitStats.totalSubmissionNum[1].submissions},
    {label: "Medium Submissions", value: parsedData.data.matchedUser.submitStats.totalSubmissionNum[2].submissions},
    {label: "Difficult Submissions", value: parsedData.data.matchedUser.submitStats.totalSubmissionNum[3].submissions},
];

    console.log("Card Data: ", cardData);

    cardStatsContainer.innerHTML = cardData.map(
    data => 
        `
            <div class="card">
                <h4>${data.label}</h4>
                <p>${data.value}</p>
            </div>
        `
 
    )

    cardStatsContainer.classList.add("active");
                
    }


    searchButton.addEventListener("click", function() {
        const username = usernameInput.value;
        console.log("Analyzing code for user:", username);
        if (validateUsername(username)) {
            fetchUserData(username); // Call the function here
        }   
    });

});
