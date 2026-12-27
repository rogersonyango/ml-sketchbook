/** A table for Insights posts. Scrolls sideways on narrow screens. */
export function Table({ head, rows, caption }: { head: string[]; rows: React.ReactNode[][]; caption?: string }) {
  return (
    <figure className="mx-0 my-7">
      <div className="overflow-x-auto rounded-[10px] border border-rule">
        <table className="w-full border-collapse text-left text-[15px] leading-[1.5]">
          <thead>
            <tr className="bg-well">
              {head.map((h) => (
                <th key={h} scope="col" className="whitespace-nowrap px-4 py-3 font-semibold text-paper">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className="border-t border-rule align-top">
                {row.map((cell, j) =>
                  j === 0 ? (
                    <th key={j} scope="row" className="px-4 py-3 font-medium text-paper">
                      {cell}
                    </th>
                  ) : (
                    <td key={j} className="px-4 py-3 text-body">
                      {cell}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {caption && <figcaption className="mt-3 text-[14px] leading-[1.6] text-muted">{caption}</figcaption>}
    </figure>
  );
}
