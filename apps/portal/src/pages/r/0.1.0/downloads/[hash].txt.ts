import { taskflowProfile } from "../../../../archive";
export function getStaticPaths() {
  return [
    ...new Map(taskflowProfile().sources.map((s) => [s.hash, s])).values(),
  ].map((s) => ({ params: { hash: s.hash }, props: { text: s.text } }));
}
export function GET({ props }: { props: { text: string } }) {
  return new Response(props.text, {
    headers: { "Content-Type": "text/plain;charset=utf-8" },
  });
}
