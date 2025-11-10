import React from "react";

interface SubHeadingProps {
  content: string;
}

const SubHeading: React.FC<SubHeadingProps> = ({ content }) => {
  return <h2 className="text-lg md:text-xl text-gray-700 text-center mb-6">{content}</h2>;
};

export default SubHeading;
