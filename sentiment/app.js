import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";
import RiTa from "https://cdn.jsdelivr.net/npm/rita@2.8.31/+esm";
import Sentiment from "https://cdn.jsdelivr.net/npm/sentiment@5.0.2/+esm";

const sentiment = new Sentiment();

const fetchData = async (year) => {
  const text = await d3.text(`./data/text/Roosevelt_${year}.txt`);
  console.log('Fetched text for', year, ':', text); 

  const tokenized = RiTa.tokenize(text);

  const scored = new Map();

  for (let i = 0; i < tokenized.length; i++) {
    const input = tokenized[i];
    const word = RiTa.stem(input);
    const isNoun = RiTa.isNoun(word);

    if (!isNoun) {
      continue;
    }

    let count = 1;
    let score = NaN;
    let category = "";

    if (scored.has(word)) {
      const prevEntry = scored.get(word);
      count = prevEntry.count + 1;
      score = prevEntry.score;
    } else {
      count = 1;
      score = sentiment.analyze(word).score;
    }

    if (score < 0) {
      category = "negative";
    } else if (score > 0) {
      category = "positive";
    } else {
      category = "neutral";
    }

    scored.set(word, { word, count, score, category });
  }

  return Array.from(scored.values());
};

const getTopWords = (arr, predicate) => {
  return arr
    .filter(predicate)
    .sort((a, b) => b.count - a.count)
    .slice(0, 20);
};

const updateVisualization = async (year) => {
  console.log('Updating visualization for year:', year);
  const data = await fetchData(year);

  const positiveWords = getTopWords(data, (d) => d.score > 0);
  const negativeWords = getTopWords(data, (d) => d.score < 0);

  const arr = d3
    .merge([positiveWords, negativeWords])
    .sort((a, b) => b.count - a.count)
    .map((entry) => {
      return Object.assign({}, entry, {
        x: entry.category === "positive" ? 0 : WIDTH,
        y: HEIGHT * 0.5,
      });
    });

  const [minSize, maxSize] = d3.extent(arr, (d) => d.count);
  const sizeScale = d3.scaleLinear().domain([minSize, maxSize]).range([25, 110]);

  const colorScale = d3
    .scaleOrdinal()
    .domain(["negative", "positive"])
    .range(["#EE7149", "#ACDBFF"]);

  const app = d3
    .select("#app")
    .html("")
    .style("position", "fixed")
    .style("inset", "0")
    .style("padding", "50px")
    .style("overflow", "auto")
    .append("div")
    .style("margin", "0 auto")
    .style("padding", "20px")
    .style("border-radius", "10px")
    .style("width", "fit-content")
    .style("background", "#fff")
    .style("box-shadow", "0px 0px 2px hsla(0, 0%, 0%, 0.1)");

  const chart = app
    .append("svg")
    .attr("width", WIDTH)
    .attr("height", HEIGHT)
    .attr("viewBox", `0 0 ${WIDTH} ${HEIGHT}`)
    .style("max-width", "100%")
    .style("height", "auto");

  const circleLayer = chart.append("g").attr("data-layer", "circle-layer");

  const ticked = () => {
    circleLayer
      .selectAll("g")
      .data(arr, (d) => d.word)
      .join(
        (enter) => {
          enter
            .append("g")
            .attr("transform", (d) => `translate(${d.x} ${d.y})`)
            .call((g) =>
              g
                .append("circle")
                .attr("r", (d) => sizeScale(d.count))
                .attr("fill", (d) => {
                  const hex = colorScale(d.category);
                  return `color-mix(in srgb, ${hex}, white 30%)`;
                })
            )
            .call((g) => {
              g.append("text")
                .attr("text-anchor", "middle")
                .attr("dominant-baseline", "middle")
                .attr('font-size', '14px')
                .attr('font-weight', 500)
                .attr("fill", (d) => {
                  const hex = colorScale(d.category);
                  return `color-mix(in srgb, ${hex}, black 70%)`;
                })
                .attr('transform', 'translate(0 -9)')
                .text((d) => d.word);

              g.append("text")
                .attr("text-anchor", "middle")
                .attr("dominant-baseline", "middle")
                .attr('font-size', '12px')
                .attr("fill", (d) => {
                  const hex = colorScale(d.category);
                  return `color-mix(in srgb, ${hex}, black 40%)`;
                })
                .attr('transform', 'translate(0 9)')
                .text((d) => d.count);
            });
        },
        (update) => {
          update.attr("transform", (d) => `translate(${d.x} ${d.y})`);
        },
        (exit) => {}
      );
  };

  const simulation = d3.forceSimulation(arr);

  simulation.force("charge", d3.forceManyBody().strength(-20));

  simulation.force(
    "x",
    d3.forceX().x((d) => {
      return d.category === "positive" ? WIDTH / 3 : (WIDTH / 3) * 2;
    })
  );

  simulation.force("y", d3.forceY().y(HEIGHT * 0.5));

  simulation.force(
    "collision",
    d3.forceCollide().radius((d) => sizeScale(d.count))
  );

  simulation.tick(50);
  simulation.on("tick", ticked);
};

const WIDTH = 900;
const HEIGHT = 700;

const initialYear = "1939";

const init = async () => {
  await updateVisualization(initialYear);
};

init();

// const timeline = document.getElementById("timeline");

// timeline.addEventListener("click", async (event) => {
//   const selectedYear = event.target.dataset.year;
//   if (selectedYear) {
//     await updateVisualization(selectedYear);
//   }
// });

const timeline = document.getElementById('timeline');

timeline.addEventListener('click', (event) => {
  const selectedYear = event.target.dataset.year;
  if (selectedYear) {
    // Remove the 'selected' class from all years
    const allYears = document.querySelectorAll('#timeline span');
    allYears.forEach((year) => year.classList.remove('selected'));

    // Add the 'selected' class to the clicked year
    event.target.classList.add('selected');

    // Call the function to update visualization with the selected year
    updateVisualization(selectedYear);
  }
});






