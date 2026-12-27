import { usePage } from "@/engine/use-page";
import { SIGNAL } from "@/lib/copy";
import { Footer } from "./chrome";
import { Go, Head, Img, Notch } from "./ui";

export function Signal() {
  const page = usePage();
  return (
    <main ref={page} className="post-page">
      <section className="post-page__top">
        <p className="over">At the signal</p>
        <h1 className="title">One arm holds back the whole of the evening</h1>
        <p className="intro">{SIGNAL.lead}</p>
      </section>
      <section className="trouble">
        <Notch at="top" />
        <Head over="The trouble">Between the far leg and the rug, anything can be on the line</Head>
        <ul>
          {SIGNAL.trouble.map(([title, text]) => (
            <li key={title} data-rise="">
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </section>
      <section className="ways">
        <Head over="What we do about it">Three habits, all of them lying down</Head>
        {SIGNAL.ways.map(({ title, text, img, alt }, i) => (
          <div key={title} className="way" data-flip={i % 2 ? "" : undefined}>
            <div>
              <h3 className="mid">{title}</h3>
              <p data-lit="long">{text}</p>
            </div>
            <div className="way__view">
              <Img name={img} alt={alt} width={1400} height={1000} />
            </div>
          </div>
        ))}
      </section>
      <section className="whistles">
        <h2 className="mid">What a driver can say with one whistle:</h2>
        <dl>
          {SIGNAL.whistles.map(([count, text]) => (
            <div key={count}>
              <dt>{count}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="rules">
        <h2 className="mid">Pinned to the post</h2>
        <ul>
          {SIGNAL.rules.map(([title, text], i) => (
            <li key={title} data-rise="">
              {i === 1 && <Img name="signal-soft" alt="" width={300} height={214} />}
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
        <Go link={{ label: "The other posts", to: "/", hash: "posts" }} className="btn" />
      </section>
      <Footer />
    </main>
  );
}
