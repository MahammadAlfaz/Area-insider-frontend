const Card = ({ children, className = '', hover = false, onClick }) => {
  return (
    <div
      className={`bg-white rounded-xl shadow-sm p-4 md:p-6 ${hover ? 'hover:shadow-md transition-shadow cursor-pointer' : ''} ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  )
}

export default Card