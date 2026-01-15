import SalesAreaDataUtils from '../../components/utils/SalesAreaDataUtils';
const CG3 = () => {
  const config = {
    tableName: 'CG3',
    title: 'CG3',
    singularTitle: 'CG3',
    codePrefix: 'CG3',
    codeField: 'CG3Code',
    nameField: 'CG3',
    placeholder: 'e.g., SAN MIGEUL CORP'
  };

  return <SalesAreaDataUtils config={config} />;
};

export default CG3;