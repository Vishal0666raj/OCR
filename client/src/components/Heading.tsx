import React from "react";

interface HeadingProps {
  content: string;
}

const Heading: React.FC<HeadingProps> = ({ content }) => {
  return <h1 className="text-3xl md:text-4xl font-bold mt-4 mb-2 text-center">{content}</h1>;
};

export default Heading;
