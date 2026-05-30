// Get current speed when popup opens
document.addEventListener('DOMContentLoaded', () => {
  updateCurrentSpeed();
});

// Apply custom speed
document.getElementById("setSpeed").addEventListener("click", () => {
  const speed = document.getElementById("speedInput").value;
  if (speed && speed >= 0.1 && speed <= 16) {
    setSpeed(speed);
  } else {
    alert("Please enter a speed between 0.1 and 16");
  }
});

// Handle Enter key in input field
document.getElementById("speedInput").addEventListener("keyup", (e) => {
  if (e.key === "Enter") {
    document.getElementById("setSpeed").click();
  }
});

// Handle quick buttons
document.querySelectorAll(".quick-buttons button").forEach((btn) => {
  btn.addEventListener("click", () => {
    const speed = btn.getAttribute("data-speed");
    document.getElementById("speedInput").value = speed;
    setSpeed(speed);
  });
});

function setSpeed(speed) {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0].url.includes("youtube.com")) {
      chrome.scripting.executeScript({
        target: { tabId: tabs[0].id },
        func: (rate) => {
          const video = document.querySelector('video');
          if (video) {
            video.playbackRate = parseFloat(rate);
            return video.playbackRate;
          }
          return null;
        },
        args: [speed]
      }, (results) => {
        if (results && results[0].result) {
          updateUI(results[0].result);
        }
      });
    } else {
      alert("This extension works only on YouTube");
    }
  });
}

function updateCurrentSpeed() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0].url.includes("youtube.com")) {
      chrome.scripting.executeScript({
        target: { tabId: tabs[0].id },
        func: () => {
          const video = document.querySelector('video');
          return video ? video.playbackRate : 1.0;
        }
      }, (results) => {
        if (results && results[0].result) {
          updateUI(results[0].result);
        }
      });
    }
  });
}

function updateUI(speed) {
  // Update current speed display
  document.getElementById("currentSpeed").textContent = speed.toFixed(2);
  
  // Update input field
  document.getElementById("speedInput").value = speed;
  
  // Update active button
  document.querySelectorAll(".quick-buttons button").forEach(btn => {
    btn.classList.toggle("active", 
      parseFloat(btn.getAttribute("data-speed")) === parseFloat(speed));
  });
}