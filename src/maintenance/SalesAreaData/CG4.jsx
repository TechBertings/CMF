import SalesAreaDataUtils from '../../components/utils/SalesAreaDataUtils';
const CG4 = () => {
  const config = {
    tableName: 'CG4',
    title: 'CG4',
    singularTitle: 'CG4',
    codePrefix: 'CG4',
    codeField: 'CG4Code',
    nameField: 'CG4',
    placeholder: 'e.g., SAN MIGEUL CORP'
  };

  return <SalesAreaDataUtils config={config} />;
};

export default CG4;