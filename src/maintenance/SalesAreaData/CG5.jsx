import SalesAreaDataUtils from '../../components/utils/SalesAreaDataUtils';
const CG5 = () => {
  const config = {
    tableName: 'CG5',
    title: 'CG5',
    singularTitle: 'CG5',
    codePrefix: 'CG5',
    codeField: 'CG5Code',
    nameField: 'CG5',
    placeholder: 'e.g., SAN MIGEUL CORP'
  };

  return <SalesAreaDataUtils config={config} />;
};

export default CG5;