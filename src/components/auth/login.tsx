"use client";

import Image from "next/image";

const Login = () => {
  return (
    <div>
      <div className="header">
        <h1>
          Get Started with{" "}
          <Image
            src="/logo.png"
            width={25}
            height={25}
            className="rounded-xl opacity-20"
            alt=""
          />{" "}
          <span className="text-primary">blurrfield</span>
        </h1>
      </div>
    </div>
  );
};

export default Login;
