class State {
  constructor(id, reward, isTerminal = false) {
    this.id = id;
    this.reward = reward;
    this.isTerminal = isTerminal;
    this.value = 0;
  }
}
class MDP {
  constructor(states, actions, gamma) {
    this.states = states;
    this.actions = actions;
    this.gamma = gamma;
    this.V = states.map((s) => s.value);
  }
  transition(state, action) {
    if (state.isTerminal) return [{ next: state, prob: 1, reward: 0 }];
    

    if (action === "right") {
      return [
        {
          next: this.states[Math.min(state.id + 1, 3)],
          prob: 0.8,
          reward: state.id + 1 === 3 ? 10 : -1,
        },
        { next: state, prob: 0.2, reward: -1 },
      ];
    }

    if (action === "left") {
      if (state.id === 0) {
        return [{ next: state, prob: 1, reward: -1 }];
      }
      return [
        { next: this.states[Math.max(state.id - 1, 0)], prob: 0.8, reward: -1 },
        { next: state, prob: 0.2, reward: -1 },
      ];
    }
  }
}

const state0 = new State(0, -1);
const state1 = new State(1, -1);
const state2 = new State(2, -1);
const state3 = new State(3, 10, true);
const states = [state0, state1, state2, state3];
const mdp = new MDP(states, ["left", "right"], 0.9);

const robot = document.querySelector("#robot");
const iterationText = document.querySelector("h1");
const squares = states.map((s, i) => document.querySelector(`#state${i}`));//

function value_iteration(states, gamma, actions) {
  let Vs = [];

  for (let s of states) {
    console.log(`\nState ${s.id}:`);
    let largetQ = -Infinity;

    for (let a of actions) {
      const Qs = mdp.transition(s, a).map(t =>{
        console.log(`${ t.prob}*(${t.reward}+${gamma}*${t.next.value})`);

   return     t.prob * (t.reward + gamma * t.next.value);
   }
      );
      console.log(Qs);
      const Qsum = Qs.reduce((acc, val) => acc + val, 0);

      if (Qsum > largetQ) largetQ = Qsum;
    }

    Vs.push(largetQ);
  }


  return Vs;
}



async function converge() {
  const epsion = 1e-6;
  let maxChange;
  let iteration = 0;

  do {
    iteration++;
    console.log(`\n\nIteration ${iteration}:`);
    iterationText.textContent = `Iteration: ${iteration}`;

    const Vs = value_iteration(states, mdp.gamma,  mdp.actions);

    maxChange = 0;
    for (let i = 0; i < states.length; i++) {
      const change = Math.abs(states[i].value - Vs[i]);
      maxChange = Math.max(maxChange, change);
      states[i].value = Vs[i];
    }
  updateSquares();
 await sleep(2000);


    console.log(
      "V-values this iteration:",
      states.map((s) => s.value.toFixed(3))
    );
  } while (maxChange > epsion);

  console.log("\nValue function has converged!");

}

converge();
if (typeof document !== "undefined") {
  document.querySelector("#run").onclick =()=>{
  //window.location.reload();
 states.forEach(s => s.value = 0);

 iteration = 0;
 robotPos=0;
 updateSquares();
    converge();
  }
  
}
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

let robotPos = 0; 

function moveRobot() {
  let moved = false;

  let s = robotPos;

  const Qleft = mdp.transition(states[s], "left").reduce(
    (acc, t) => acc + t.prob * (t.reward + mdp.gamma * t.next.value), 0
  );

  const Qright = mdp.transition(states[s], "right").reduce(
    (acc, t) => acc + t.prob * (t.reward + mdp.gamma * t.next.value), 0
  );

  if (Qright > Qleft && robotPos < 4) {
    robotPos++;
    moved = true;
  } else if (Qleft > Qright && robotPos > 0) {
    robotPos--;
    moved = true;
  }

  robot.style.transform = `translateX(${robotPos * 220}px)`;

  if (moved) {
    setTimeout(moveRobot, 600);
  }
}


function updateSquares() {
  states.forEach((s, i) => {
    let Qleft = mdp.transition(s, "left").reduce(
      (acc, t) => acc + t.prob * (t.reward + mdp.gamma * t.next.value),
      0
    );
    let Qright = mdp.transition(s, "right").reduce(
      (acc, t) => acc + t.prob * (t.reward + mdp.gamma * t.next.value),
      0
    );

    squares[i].querySelector(".q-left").innerText = `Left: ${Qleft.toFixed(3)}`;
    squares[i].querySelector(".q-right").innerText = `Right: ${Qright.toFixed(3)}`;
    squares[i].querySelector(".v-value").innerText = `V: ${s.value.toFixed(3)}`;
  });

  moveRobot();
  
}
