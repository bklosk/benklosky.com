import { Ink } from "./ink";
import { KalshiReturn } from "./kalshi-return";

export default function Home() {
  return (
    <div id="about" className="intro">
      <Ink>
        <p>
          I create new ventures and products for Steve Levitt&apos;s{" "}
          <a href="https://risc.uchicago.edu">lab</a> (of{" "}
          <span className="italic">Freakonomics</span> fame).
        </p>
        <p>
          I&apos;ve worked as a machine learning engineer, an econ researcher, and
          as an apprentice at a police department.
        </p>
        <p>
          I&apos;m also a{" "}
          <a href="https://en.wikipedia.org/wiki/Maker_culture">maker</a>. I love
          economics, fabricating objects, and{" "}
          <a href="https://en.wikipedia.org/wiki/Just-in-time_learning">
            just-in-time learning
          </a>
          . I also trade using alt-data for fun, my live return on Kalshi is{" "}
          <KalshiReturn />.
        </p>
      </Ink>
    </div>
  );
}
