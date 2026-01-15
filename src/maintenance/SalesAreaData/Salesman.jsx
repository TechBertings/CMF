import SalesAreaDataUtils from '../../components/utils/SalesAreaDataUtils';
const Salesman = () => {
  const config = {
    tableName: 'Salesman',
    title: 'Salesman',
    singularTitle: 'Salesman',
    codePrefix: 'Salesman',
    codeField: 'SalesmanCode',
    nameField: 'Salesman',
    placeholder: 'e.g., SAN MIGEUL CORP'
  };

  return <SalesAreaDataUtils config={config} />;
};

export default Salesman;