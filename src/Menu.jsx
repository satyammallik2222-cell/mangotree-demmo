import { menuGroups } from './menu.js';

const money = value => `₹${value}`;

function Dish({ item: [name, note, price] }) {
  return (
    <li>
      <span className="dish-name">{name}{note && <small>{note}</small>}</span>
      <span className="dish-price">{money(price)}</span>
    </li>
  );
}

function Diet({ diet }) {
  const label = diet === 'veg' ? 'Vegetarian' : 'Non-vegetarian';
  return <p className={`diet diet-${diet}`}><span aria-hidden="true" />{label}</p>;
}

export function Menu() {
  return (
    <section className="section menu" id="menu" aria-labelledby="menu-title">
      <div className="wrap">
        <div className="menu-head" data-reveal="">
          <p className="eyebrow section-index">04 · The menu</p>
          <h2 className="display" id="menu-title">Plates, pours<br />and <em>sweet things.</em></h2>
          <p className="lead">Prices in rupees, taxes as applicable.</p>
        </div>


        <div className="menu-groups" data-reveal="" data-stagger="">
          {menuGroups.map(group => (
            <section className="menu-group" key={group.title} aria-label={group.title}>
              <h3>{group.title}</h3>
              {group.items && <ul>{group.items.map(item => <Dish key={item[0] + item[1]} item={item} />)}</ul>}
              {group.sections?.map(section => (
                <div key={section.diet}>
                  <Diet diet={section.diet} />
                  <ul>{section.items.map(item => <Dish key={item[0]} item={item} />)}</ul>
                </div>
              ))}
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
