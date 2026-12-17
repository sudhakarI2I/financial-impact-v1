import ellipsisIcon from '../../assets/icons/ellipsis-vertical.svg';
import './SectionHeader.css';

export default function SectionHeader({ title, id }) {
  return (
    <div className="section-header">
      <h2 className="section-header__title" id={id}>
        {title}
      </h2>
      <button type="button" className="icon-button section-header__menu" aria-label={`More options for ${title}`}>
        <img src={ellipsisIcon} alt="" width="24" height="24" />
      </button>
    </div>
  );
}
