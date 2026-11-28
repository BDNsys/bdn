type LogoProps = {
  compact?: boolean;
  className?: string;
};

export function Logo({ compact = false, className = "" }: LogoProps) {
  return (
    <span className={`logo ${className}`.trim()}>
      <img
        className="logo-mark"
        src="/static/bdnpage/images/bdn-04.png"
        alt=""
        width={40}
        height={40}
      />
      {!compact && (
        <span className="logo-type">
          <span className="logo-word">BDN</span>
          <span className="logo-sub">Digital Studio</span>
        </span>
      )}
    </span>
  );
}
