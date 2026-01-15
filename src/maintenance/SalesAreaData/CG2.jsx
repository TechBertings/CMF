import SalesAreaDataUtils from '../../components/utils/SalesAreaDataUtils';
const CG2 = () => {
  const config = {
    tableName: 'CG2',
    title: 'CG2',
    singularTitle: 'CG2',
    codePrefix: 'CG2',
    codeField: 'CG2Code',
    nameField: 'CG2',
    placeholder: 'e.g., SAN MIGEUL CORP'
  };

  return <SalesAreaDataUtils config={config} />;
};

export default CG2;